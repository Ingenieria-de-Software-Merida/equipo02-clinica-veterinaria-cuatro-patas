const { Cita, TipoCita, EstadoCita } = require('../../src/domain/Cita');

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
