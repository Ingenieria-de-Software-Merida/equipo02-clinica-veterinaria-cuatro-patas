const { Cita, TipoCita, EstadoCita } = require('../../src/domain/Cita');
const { RepositorioCitas, ResultadoGuardar } = require('../../src/repositories/RepositorioCitas');
const { Animal } = require('../../src/domain/Animal');
const { RepositorioAnimales } = require('../../src/repositories/RepositorioAnimales');
const { Usuario, PERFILES } = require('../../src/domain/Usuario');
const { GestorCitas, ESPECIALIDAD_EXOTICOS } = require('../../src/services/GestorCitas');
const { BusinessRuleError } = require('../../src/domain/BusinessRuleError');

// Pruebas unitarias de la HU-01 · Registrar cita en un hueco libre del veterinario adecuado (CU-01).
// Cada prueba prepara sus propios datos: ninguna depende de otra ni de data/preloaded.json.

// Una cita válida: la consulta del CA1. Cada prueba cambia solo lo que necesita.
function datosCita(cambios = {}) {
  return {
    idAnimal: 'luna',
    idVeterinario: 'vet-1',
    tipo: TipoCita.CONSULTA,
    origen: 'MOSTRADOR',
    inicio: '2026-11-20T10:00:00',
    ...cambios,
  };
}

// 1. Una clase del dominio: Cita, con su duración según el tipo (RN-12).
describe('HU-01 · Cita (dominio)', () => {
  test('HU-01 CA1 · una consulta a las 10:00 ocupa de 10:00 a 10:20', () => {
    const cita = new Cita(datosCita());

    expect(cita.fin).toBe('2026-11-20T10:20:00');
  });

  test('HU-01 CA1 · la cita nace programada', () => {
    const cita = new Cita(datosCita());

    expect(cita.estado).toBe(EstadoCita.PROGRAMADA);
  });

  test.each([
    [TipoCita.CONSULTA, undefined, 20],
    [TipoCita.VACUNACION, undefined, 15],
    [TipoCita.CIRUGIA, 90, 90],
  ])('HU-01 RN-12 · una cita de tipo %s (duración indicada: %s) dura %i minutos', (tipo, duracion, minutos) => {
    expect(Cita.duracionPara(tipo, duracion)).toBe(minutos);
  });

  test.each([
    [undefined],
    [0],
    [-30],
  ])('HU-01 RN-12 · una cirugía sin duración válida (%s) no tiene duración', (duracion) => {
    expect(Cita.duracionPara(TipoCita.CIRUGIA, duracion)).toBeNull();
  });

  test('HU-01 RN-12 · una vacunación a las 10:00 ocupa de 10:00 a 10:15', () => {
    const cita = new Cita(datosCita({ tipo: TipoCita.VACUNACION }));

    expect(cita.fin).toBe('2026-11-20T10:15:00');
  });
});

// 2. Valores límite de la franja [inicio, fin): el fin no forma parte de la cita (RN-11 y RN-02).
describe('HU-01 · Cita: solape de franjas (dominio)', () => {
  test.each([
    ['09:40', false],
    ['09:41', true],
    ['10:00', true],
    ['10:19', true],
    ['10:20', false],
  ])('HU-01 RN-11 · una consulta a las %s frente a otra de 10:00 a 10:20: se solapan = %s', (hora, seSolapan) => {
    const citada = new Cita(datosCita());
    const nueva = new Cita(datosCita({ inicio: `2026-11-20T${hora}:00` }));

    expect(nueva.solapaCon(citada)).toBe(seSolapan);
  });

  test.each([
    ['08:00', false],
    ['10:00', true],
    ['11:00', false],
  ])('HU-01 RN-02 · una cirugía de 60 min a las %s frente al quirófano ocupado de 9:00 a 11:00: se solapan = %s', (hora, seSolapan) => {
    const ocupaQuirofano = new Cita(datosCita({ tipo: TipoCita.CIRUGIA, inicio: '2026-11-20T09:00:00', duracion: 120 }));
    const nueva = new Cita(datosCita({ tipo: TipoCita.CIRUGIA, inicio: `2026-11-20T${hora}:00`, duracion: 60 }));

    expect(nueva.solapaCon(ocupaQuirofano)).toBe(seSolapan);
  });

  test.each([
    [TipoCita.CIRUGIA, 60, true],
    [TipoCita.CONSULTA, undefined, false],
    [TipoCita.VACUNACION, undefined, false],
  ])('HU-01 RN-02 · una cita de tipo %s (duración %s) usa el quirófano = %s', (tipo, duracion, usaQuirofano) => {
    const cita = new Cita(datosCita({ tipo, duracion }));

    expect(cita.usaQuirofano()).toBe(usaQuirofano);
  });
});

// 3. El repositorio: comprueba los choques con las citas ya guardadas y guarda en el mismo
//    paso, como decide el ADR-02 (SDD 2.4, RepositorioCitas).
describe('HU-01 · RepositorioCitas (repositorio)', () => {
  // Una cita de datosCita con los cambios indicados.
  function cita(cambios = {}) {
    return new Cita(datosCita(cambios));
  }

  test('HU-01 CA1 · guarda la cita si el veterinario está libre y le asigna un id', () => {
    const citas = new RepositorioCitas();

    const { resultado, cita: guardada } = citas.guardar(cita());

    expect(resultado).toBe(ResultadoGuardar.CREADA);
    expect(guardada.id).toBe(1);
    expect(citas.findAll()).toHaveLength(1);
  });

  test('HU-01 · convierte las citas con las que arranca en objetos Cita', () => {
    const citas = new RepositorioCitas([datosCita()]);

    expect(citas.findAll()[0]).toBeInstanceOf(Cita);
  });

  test.each([
    ['vet-1', '10:19', ResultadoGuardar.OCUPADA],
    ['vet-1', '10:20', ResultadoGuardar.CREADA],
    ['vet-2', '10:00', ResultadoGuardar.CREADA],
  ])('HU-01 RN-11 · con vet-1 citado de 10:00 a 10:20, una consulta de %s a las %s: %s', (idVeterinario, hora, esperado) => {
    const citas = new RepositorioCitas([datosCita()]);

    const { resultado } = citas.guardar(cita({ idVeterinario, inicio: `2026-11-20T${hora}:00` }));

    expect(resultado).toBe(esperado);
  });

  test('HU-01 RN-11 · si la cita choca, no guarda nada', () => {
    const citas = new RepositorioCitas([datosCita()]);

    citas.guardar(cita({ inicio: '2026-11-20T10:10:00' }));

    expect(citas.findAll()).toHaveLength(1);
  });

  // El quirófano ocupado de 9:00 a 11:00 por una cirugía de otro veterinario (la del CA2).
  const CIRUGIA_EN_QUIROFANO = {
    idAnimal: 'rex', idVeterinario: 'vet-3', tipo: TipoCita.CIRUGIA, origen: 'MOSTRADOR', inicio: '2026-11-20T09:00:00', duracion: 120,
  };

  test.each([
    [TipoCita.CIRUGIA, '10:00', ResultadoGuardar.QUIROFANO_OCUPADO],
    [TipoCita.CIRUGIA, '11:00', ResultadoGuardar.CREADA],
    [TipoCita.CIRUGIA, '08:00', ResultadoGuardar.CREADA],
    [TipoCita.CONSULTA, '10:00', ResultadoGuardar.CREADA],
  ])('HU-01 RN-02 · con el quirófano ocupado de 9:00 a 11:00, una cita de tipo %s a las %s: %s', (tipo, hora, esperado) => {
    const citas = new RepositorioCitas([CIRUGIA_EN_QUIROFANO]);

    const { resultado } = citas.guardar(cita({ tipo, inicio: `2026-11-20T${hora}:00`, duracion: 60 }));

    expect(resultado).toBe(esperado);
  });

  test('HU-01 RN-11 · elige el veterinario libre de id menor si hay varios', () => {
    const citas = new RepositorioCitas();

    expect(citas.veterinarioLibre(['vet-2', 'vet-1'], cita())).toBe('vet-1');
  });

  test('HU-01 RN-11 · si el primero está ocupado, elige el siguiente libre', () => {
    const citas = new RepositorioCitas([datosCita({ idVeterinario: 'vet-1' })]);

    expect(citas.veterinarioLibre(['vet-1', 'vet-2'], cita())).toBe('vet-2');
  });

  test('HU-01 RN-11 · sin ningún veterinario libre en la franja, no devuelve ninguno', () => {
    const citas = new RepositorioCitas([datosCita({ idVeterinario: 'vet-1' }), datosCita({ idVeterinario: 'vet-2' })]);

    expect(citas.veterinarioLibre(['vet-1', 'vet-2'], cita())).toBeNull();
  });
});

// 4. El servicio: GestorCitas.registrarCita coordina el animal, los veterinarios y el
//    repositorio (SDD 2.4 y secuencia 1).
describe('HU-01 · Registrar cita (servicio)', () => {
  // Un Animal real (SDD 2.2), con los datos obligatorios de la ficha.
  function animal({ id, especie = 'Perro', estadoFicha = 'ABIERTA' }) {
    return new Animal({
      id,
      nombre: id,
      especie,
      raza: 'Común',
      fechaNacimiento: '2022-05-10',
      sexo: 'Hembra',
      peso: 10,
      estadoFicha,
      propietarioResponsable: { id: 'prop-1', nombre: 'Ana' },
    });
  }

  function veterinario(id, especialidades = []) {
    return new Usuario({
      id, nombre: id, login: id, hashClave: 'x', perfil: PERFILES.VETERINARIO, especialidades,
    });
  }

  const LUNA = animal({ id: 'luna' });
  const KIWI = animal({ id: 'kiwi', especie: 'Hurón' });
  const VET_GENERAL = veterinario('vet-1');
  const VET_EXOTICOS = veterinario('vet-2', [ESPECIALIDAD_EXOTICOS]);

  // Prepara un gestor nuevo para cada prueba con los animales, usuarios y citas indicados.
  function setUp({
    animales = [LUNA, KIWI], usuarios = [VET_GENERAL, VET_EXOTICOS], citasIniciales = [], horario,
  } = {}) {
    const repositorioAnimales = new RepositorioAnimales();
    animales.forEach((a) => repositorioAnimales.guardar(a));
    const citas = new RepositorioCitas(citasIniciales);
    const gestor = new GestorCitas({
      animales: repositorioAnimales, usuarios, citas, horario,
    });
    return { gestor, citas };
  }

  // Una petición válida: la consulta del CA1. Cada prueba cambia solo lo que necesita.
  function peticion(cambios = {}) {
    return {
      idAnimal: 'luna', tipo: TipoCita.CONSULTA, inicio: '2026-11-20T10:00:00', origen: 'MOSTRADOR', ...cambios,
    };
  }

  // Ejecuta la acción y devuelve el BusinessRuleError que lanza (o falla si no lanza ninguno).
  function errorDe(accion) {
    try {
      accion();
    } catch (error) {
      return error;
    }
    throw new Error('Se esperaba un rechazo y la cita se ha registrado');
  }

  test('HU-01 CA1 · registra la consulta de 10:00 a 10:20 con un veterinario libre', () => {
    const { gestor, citas } = setUp({ usuarios: [VET_GENERAL] });

    const cita = gestor.registrarCita(peticion());

    expect(cita).toMatchObject({
      idAnimal: 'luna', idVeterinario: 'vet-1', inicio: '2026-11-20T10:00:00', fin: '2026-11-20T10:20:00', estado: EstadoCita.PROGRAMADA,
    });
    expect(citas.findAll()).toHaveLength(1);
  });

  test('HU-01 CA3 · el hurón es un animal exótico', () => {
    expect(KIWI.esExotico()).toBe(true);
  });

  test('HU-01 CA3 · un hurón se cita con el veterinario de exóticos y nunca con otro', () => {
    const { gestor } = setUp();

    const cita = gestor.registrarCita(peticion({ idAnimal: 'kiwi' }));

    expect(cita.idVeterinario).toBe('vet-2');
  });

  test('HU-01 CA3 · un hurón sin veterinario de exóticos se rechaza con 400', () => {
    const { gestor, citas } = setUp({ usuarios: [VET_GENERAL] });

    const error = errorDe(() => gestor.registrarCita(peticion({ idAnimal: 'kiwi' })));

    expect(error).toBeInstanceOf(BusinessRuleError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('No hay ningún veterinario que pueda atender esta especie');
    expect(citas.findAll()).toHaveLength(0);
  });

  // 5. Rechazos: cada uno con su código HTTP y su texto, y sin guardar nada (SDD 2.4).
  test('HU-01 · inválida · un animal que no existe se rechaza con 404', () => {
    const { gestor, citas } = setUp();

    const error = errorDe(() => gestor.registrarCita(peticion({ idAnimal: 'nadie' })));

    expect(error.status).toBe(404);
    expect(error.message).toBe('No existe el animal indicado');
    expect(citas.findAll()).toHaveLength(0);
  });

  test('HU-01 · inválida · un animal con la ficha cerrada se rechaza con 409', () => {
    const { gestor, citas } = setUp({ animales: [animal({ id: 'toby', estadoFicha: 'CERRADA' })] });

    const error = errorDe(() => gestor.registrarCita(peticion({ idAnimal: 'toby' })));

    expect(error.status).toBe(409);
    expect(error.message).toBe('La ficha del animal está cerrada');
    expect(citas.findAll()).toHaveLength(0);
  });

  test('HU-01 RN-12 · una cirugía sin duración se rechaza con 400', () => {
    const { gestor, citas } = setUp();

    const error = errorDe(() => gestor.registrarCita(peticion({ tipo: TipoCita.CIRUGIA })));

    expect(error.status).toBe(400);
    expect(error.message).toBe('Una cirugía necesita la duración que indique el veterinario');
    expect(citas.findAll()).toHaveLength(0);
  });

  test('HU-01 RN-11 · sin ningún veterinario libre en la franja se rechaza con 409', () => {
    const { gestor, citas } = setUp({
      usuarios: [VET_GENERAL],
      citasIniciales: [{ ...peticion(), idVeterinario: 'vet-1' }],
    });

    const error = errorDe(() => gestor.registrarCita(peticion({ inicio: '2026-11-20T10:10:00' })));

    expect(error.status).toBe(409);
    expect(error.message).toMatch(/^No hay ningún veterinario libre en esa franja/);
    expect(citas.findAll()).toHaveLength(1);
  });

  test('HU-01 CA2 · una cirugía a las 10:00 con el quirófano ocupado de 9:00 a 11:00 se rechaza con 409', () => {
    const { gestor, citas } = setUp({
      usuarios: [VET_GENERAL, veterinario('vet-3')],
      citasIniciales: [{
        idAnimal: 'rex', idVeterinario: 'vet-3', tipo: TipoCita.CIRUGIA, origen: 'MOSTRADOR', inicio: '2026-11-20T09:00:00', duracion: 120,
      }],
    });

    const error = errorDe(() => gestor.registrarCita(peticion({ tipo: TipoCita.CIRUGIA, duracion: 60 })));

    expect(error.status).toBe(409);
    expect(error.message).toMatch(/^El quirófano está ocupado en esa franja/);
    expect(citas.findAll()).toHaveLength(1);
  });

  // 6. El siguiente hueco (CA2): al rechazar por SIN_HUECO o QUIROFANO_OCUPADO se propone
  //    la primera franja libre del mismo día dentro del horario de la clínica.
  const CIRUGIA_DE_9_A_11 = {
    idAnimal: 'rex', idVeterinario: 'vet-3', tipo: TipoCita.CIRUGIA, origen: 'MOSTRADOR', inicio: '2026-11-20T09:00:00', duracion: 120,
  };

  test('HU-01 CA2 · con el quirófano ocupado de 9:00 a 11:00 propone las 11:00', () => {
    const { gestor } = setUp({ usuarios: [VET_GENERAL], citasIniciales: [CIRUGIA_DE_9_A_11] });

    const error = errorDe(() => gestor.registrarCita(peticion({ tipo: TipoCita.CIRUGIA, duracion: 60 })));

    expect(error.status).toBe(409);
    expect(error.message).toBe('El quirófano está ocupado en esa franja. Siguiente hueco: 2026-11-20T11:00');
  });

  test('HU-01 CA2 · el hueco propuesto tiene libres el quirófano y también el veterinario', () => {
    const { gestor } = setUp({
      usuarios: [VET_GENERAL],
      citasIniciales: [CIRUGIA_DE_9_A_11, { ...peticion({ inicio: '2026-11-20T11:00:00' }), idVeterinario: 'vet-1' }],
    });

    const error = errorDe(() => gestor.registrarCita(peticion({ tipo: TipoCita.CIRUGIA, duracion: 60 })));

    expect(error.message).toBe('El quirófano está ocupado en esa franja. Siguiente hueco: 2026-11-20T11:20');
  });

  test('HU-01 RN-11 · sin veterinario libre a las 10:10 propone las 10:20', () => {
    const { gestor } = setUp({
      usuarios: [VET_GENERAL],
      citasIniciales: [{ ...peticion(), idVeterinario: 'vet-1' }],
    });

    const error = errorDe(() => gestor.registrarCita(peticion({ inicio: '2026-11-20T10:10:00' })));

    expect(error.message).toBe('No hay ningún veterinario libre en esa franja. Siguiente hueco: 2026-11-20T10:20');
  });

  test('HU-01 RN-11 · si no queda hueco ese día dentro del horario, lo dice', () => {
    const { gestor } = setUp({
      usuarios: [VET_GENERAL],
      citasIniciales: [{ ...peticion(), idVeterinario: 'vet-1' }],
      horario: { apertura: '09:00', cierre: '10:20' },
    });

    const error = errorDe(() => gestor.registrarCita(peticion({ inicio: '2026-11-20T10:10:00' })));

    expect(error.message).toBe('No hay ningún veterinario libre en esa franja. No queda ningún hueco libre ese día');
  });

  // 7. Valores límite en el gestor y entradas con formato incorrecto (400).
  test.each([
    ['10:19', 409],
    ['10:20', 201],
  ])('HU-01 RN-11 · con un solo veterinario citado de 10:00 a 10:20, una consulta a las %s: %i', (hora, codigo) => {
    const { gestor } = setUp({ usuarios: [VET_GENERAL], citasIniciales: [{ ...peticion(), idVeterinario: 'vet-1' }] });

    const registrar = () => gestor.registrarCita(peticion({ inicio: `2026-11-20T${hora}:00` }));

    if (codigo === 201) {
      expect(registrar().inicio).toBe(`2026-11-20T${hora}:00`);
    } else {
      expect(errorDe(registrar).status).toBe(codigo);
    }
  });

  test.each([
    ['08:00'],
    ['11:00'],
  ])('HU-01 RN-02 · con el quirófano ocupado de 9:00 a 11:00, una cirugía de 60 min a las %s se acepta', (hora) => {
    const { gestor } = setUp({ usuarios: [VET_GENERAL], citasIniciales: [CIRUGIA_DE_9_A_11] });

    const cita = gestor.registrarCita(peticion({ tipo: TipoCita.CIRUGIA, duracion: 60, inicio: `2026-11-20T${hora}:00` }));

    expect(cita.usaQuirofano()).toBe(true);
  });

  test.each([
    ['un tipo de cita que no existe', { tipo: 'PELUQUERIA' }, 'El tipo de cita no es válido'],
    ['un origen que no existe', { origen: 'CORREO' }, 'El origen de la cita no es válido'],
    ['una fecha de inicio mal escrita', { inicio: '20/11/2026 10:00' }, 'La fecha de inicio no es válida'],
    ['una cita sin fecha de inicio', { inicio: undefined }, 'La fecha de inicio no es válida'],
  ])('HU-01 · inválida · %s se rechaza con 400', (_caso, cambios, motivo) => {
    const { gestor, citas } = setUp();

    const error = errorDe(() => gestor.registrarCita(peticion(cambios)));

    expect(error.status).toBe(400);
    expect(error.message).toBe(motivo);
    expect(citas.findAll()).toHaveLength(0);
  });
});
