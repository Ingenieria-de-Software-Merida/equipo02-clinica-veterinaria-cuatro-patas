const request = require('supertest');
const { createApp } = require('../../src/app');
const Hospitalizacion = require('../../src/domain/Hospitalizacion');
const RepositorioHospitalizaciones = require('../../src/repositories/RepositorioHospitalizaciones');
const { RepositorioAnimales } = require('../../src/repositories/RepositorioAnimales');
const { Animal, ESTADOS_FICHA } = require('../../src/domain/Animal');
const { Usuario, PERFILES } = require('../../src/domain/Usuario');
const { ControlAcceso } = require('../../src/services/ControlAcceso');
const { fixedClock } = require('../../src/clock');

const AHORA = '2026-12-10T10:00:00Z';

function crearAnimal({ id, estadoFicha = ESTADOS_FICHA.ABIERTA }) {
  return new Animal({
    id,
    nombre: id,
    especie: 'Perro',
    raza: 'Mestizo',
    fechaNacimiento: '2020-01-01',
    sexo: 'Hembra',
    peso: 10,
    estadoFicha,
    propietarioResponsable: { id: `prop-${id}`, nombre: 'Ana' },
  });
}

function crearAnimales() {
  const animales = new RepositorioAnimales();
  animales.guardar(crearAnimal({ id: 'luna' }));
  animales.guardar(crearAnimal({ id: 'toby', estadoFicha: ESTADOS_FICHA.CERRADA }));
  return animales;
}

function crearControlAcceso() {
  return new ControlAcceso([
    new Usuario({ id: 'vet-1', nombre: 'Veterinaria', login: 'vet1', hashClave: 'hash', perfil: PERFILES.VETERINARIO }),
    new Usuario({ id: 'aux-1', nombre: 'Auxiliar', login: 'aux1', hashClave: 'hash', perfil: PERFILES.AUXILIAR }),
  ]);
}

function buildApp(boxesOcupados = 0) {
  const hospitalizaciones = new RepositorioHospitalizaciones();
  for (let box = 1; box <= boxesOcupados; box++) {
    hospitalizaciones.guardar(new Hospitalizacion({
      idAnimal: `ocupante-${box}`, numeroBox: box, fechaIngreso: new Date(AHORA),
    }));
  }
  return createApp({
    animales: crearAnimales(),
    hospitalizaciones,
    controlAcceso: crearControlAcceso(),
    clock: fixedClock(AHORA),
  });
}

describe('HU-06 · POST /hospitalizaciones', () => {
  test('HU-06 CA1 · responde 201 con la hospitalización en el box libre', async () => {
    const response = await request(buildApp(7)).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: 'luna' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      idHospitalizacion: 8, idAnimal: 'luna', numeroBox: 8, fechaIngreso: '2026-12-10',
    });
  });

  test('HU-06 CA2 · responde 409 si los 8 boxes están ocupados', async () => {
    const response = await request(buildApp(8)).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: 'luna' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ reason: 'No hay ningún box libre' });
  });

    test('HU-06 · responde 404 si el animal no existe', async () => {
    const response = await request(buildApp(0)).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: 'fantasma' });

    expect(response.status).toBe(404);
    expect(response.body.reason).toEqual(expect.any(String));
  });

    test('HU-06 · responde 409 si la ficha del animal está cerrada', async () => {
    const response = await request(buildApp(0)).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: 'toby' });

    expect(response.status).toBe(409);
    expect(response.body.reason).toEqual(expect.any(String));
  });

    test('HU-06 · con 0 boxes ocupados asigna el box 1', async () => {
    const response = await request(buildApp(0)).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: 'luna' });

    expect(response.status).toBe(201);
    expect(response.body.numeroBox).toBe(1);
  });

  test('HU-06 · responde 401 sin la cabecera x-usuario', async () => {
    const response = await request(buildApp(0)).post('/hospitalizaciones').send({ idAnimal: 'luna' });

    expect(response.status).toBe(401);
    expect(response.body.reason).toEqual(expect.any(String));
  });

  test('HU-06 · responde 403 si quien hospitaliza es un auxiliar', async () => {
    const response = await request(buildApp(0)).post('/hospitalizaciones').set('x-usuario', 'aux-1').send({ idAnimal: 'luna' });

    expect(response.status).toBe(403);
    expect(response.body.reason).toEqual(expect.any(String));
  });
  describe('HU-06 · entradas inválidas', () => {
    test('HU-06 · inválida · responde 400 si el cuerpo no trae idAnimal', async () => {
      const app = buildApp(0);
      const response = await request(app).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ reason: 'Falta el animal que se quiere hospitalizar' });
    });

    test('HU-06 · inválida · responde 400 si la petición no tiene cuerpo', async () => {
      const response = await request(buildApp(0)).post('/hospitalizaciones').set('x-usuario', 'vet-1');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ reason: 'Falta el animal que se quiere hospitalizar' });
    });

    test.each([
      ['vacío', ''],
      ['solo espacios', '   '],
      ['un número', 123],
      ['nulo', null],
    ])('HU-06 · inválida · responde 400 si idAnimal es %s', async (_caso, idAnimal) => {
      const response = await request(buildApp(0)).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ reason: 'Falta el animal que se quiere hospitalizar' });
    });

    test('HU-06 · inválida · un rechazo por entrada no válida no ocupa ningún box', async () => {
      const app = buildApp(7);
      await request(app).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: '' });
      const response = await request(app).post('/hospitalizaciones').set('x-usuario', 'vet-1').send({ idAnimal: 'luna' });

      expect(response.status).toBe(201);
      expect(response.body.numeroBox).toBe(8);
    });
  });
});
