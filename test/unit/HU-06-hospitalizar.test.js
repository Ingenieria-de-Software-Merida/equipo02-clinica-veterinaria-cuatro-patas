const Hospitalizacion = require('../../src/domain/Hospitalizacion');
const RepositorioHospitalizaciones = require('../../src/repositories/RepositorioHospitalizaciones');
const { RepositorioAnimales } = require('../../src/repositories/RepositorioAnimales');
const { Animal, ESTADOS_FICHA } = require('../../src/domain/Animal');
const { GestorAtencion } = require('../../src/services/GestorAtencion');
const { fixedClock } = require('../../src/clock');

const AHORA = new Date('2026-12-10T10:00:00Z');

describe('HU-06 · Hospitalizar (servicio)', () => {
  function animal({ id, abierta = true }) {
    return new Animal({
      id,
      nombre: id,
      especie: 'Perro',
      raza: 'Mestizo',
      fechaNacimiento: '2020-01-01',
      sexo: 'Hembra',
      peso: 10,
      estadoFicha: abierta ? ESTADOS_FICHA.ABIERTA : ESTADOS_FICHA.CERRADA,
      propietarioResponsable: { id: `prop-${id}`, nombre: 'Ana' },
    });
  }

  function repositorioDe(animales) {
    const repositorio = new RepositorioAnimales();
    animales.forEach((a) => repositorio.guardar(a));
    return repositorio;
  }

  function setUp({ animales = [animal({ id: 'luna' })], boxesOcupados = 0 } = {}) {
    const hospitalizaciones = new RepositorioHospitalizaciones();
    for (let box = 1; box <= boxesOcupados; box++) {
      hospitalizaciones.guardar(new Hospitalizacion({
        idAnimal: `ocupante-${box}`, numeroBox: box, fechaIngreso: AHORA,
      }));
    }
    const gestor = new GestorAtencion({
      animales: repositorioDe(animales), hospitalizaciones, clock: fixedClock(AHORA),
    });
    return { gestor, hospitalizaciones };
  }

  function errorDe(accion) {
    try {
      accion();
    } catch (error) {
      return error;
    }
    throw new Error('Se esperaba un rechazo y el animal se ha hospitalizado');
  }

  test('HU-06 CA1 · con 7 boxes ocupados, asigna el box libre y quedan 8 de 8 ocupados', () => {
    const { gestor, hospitalizaciones } = setUp({ boxesOcupados: 7 });

    const hospitalizacion = gestor.hospitalizar({ idAnimal: 'luna' });

    expect(hospitalizacion).toMatchObject({ id: 8, idAnimal: 'luna', numeroBox: 8, fechaIngreso: AHORA });
    expect(hospitalizaciones.buscarBoxLibre()).toBeUndefined();
  });

  test('HU-06 CA2 · con los 8 boxes ocupados, avisa de que no hay box libre y no registra el ingreso', () => {
    const { gestor, hospitalizaciones } = setUp({ boxesOcupados: 8 });

    const error = errorDe(() => gestor.hospitalizar({ idAnimal: 'luna' }));

    expect(error.status).toBe(409);
    expect(error.message).toBe('No hay ningún box libre');
    expect(hospitalizaciones.hospitalizaciones).toHaveLength(8);
  });

  test('HU-06 · inválida · un animal que no existe se rechaza con 404', () => {
    const { gestor, hospitalizaciones } = setUp();

    const error = errorDe(() => gestor.hospitalizar({ idAnimal: 'nadie' }));

    expect(error.status).toBe(404);
    expect(error.message).toBe('No existe el animal indicado');
    expect(hospitalizaciones.hospitalizaciones).toHaveLength(0);
  });

  test('HU-06 · inválida · un animal con la ficha cerrada se rechaza con 409', () => {
    const { gestor, hospitalizaciones } = setUp({ animales: [animal({ id: 'toby', abierta: false })] });

    const error = errorDe(() => gestor.hospitalizar({ idAnimal: 'toby' }));

    expect(error.status).toBe(409);
    expect(error.message).toBe('La ficha del animal está cerrada');
    expect(hospitalizaciones.hospitalizaciones).toHaveLength(0);
  });
});