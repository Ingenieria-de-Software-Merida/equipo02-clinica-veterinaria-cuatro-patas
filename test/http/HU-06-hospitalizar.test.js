const request = require('supertest');
const { createApp } = require('../../src/app');
const Hospitalizacion = require('../../src/domain/Hospitalizacion');
const RepositorioHospitalizaciones = require('../../src/repositories/RepositorioHospitalizaciones');
const { InMemoryRepository } = require('../../src/repositories/InMemoryRepository');
const { fixedClock } = require('../../src/clock');

const AHORA = '2026-12-10T10:00:00Z';

function buildApp(boxesOcupados = 0) {
  const hospitalizaciones = new RepositorioHospitalizaciones();
  for (let box = 1; box <= boxesOcupados; box++) {
    hospitalizaciones.guardar(new Hospitalizacion({
      idAnimal: `ocupante-${box}`, numeroBox: box, fechaIngreso: new Date(AHORA),
    }));
  }
  return createApp({
    animales: new InMemoryRepository([{ id: 'luna', estaAbierta: () => true }]),
    hospitalizaciones,
    clock: fixedClock(AHORA),
  });
}

describe('HU-06 · POST /hospitalizaciones', () => {
  test('HU-06 CA1 · responde 201 con la hospitalización en el box libre', async () => {
    const response = await request(buildApp(7)).post('/hospitalizaciones').send({ idAnimal: 'luna' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      idHospitalizacion: 8, idAnimal: 'luna', numeroBox: 8, fechaIngreso: '2026-12-10T10:00:00.000Z',
    });
  });

  test('HU-06 CA2 · responde 409 si los 8 boxes están ocupados', async () => {
    const response = await request(buildApp(8)).post('/hospitalizaciones').send({ idAnimal: 'luna' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ reason: 'No hay ningún box libre' });
  });
});