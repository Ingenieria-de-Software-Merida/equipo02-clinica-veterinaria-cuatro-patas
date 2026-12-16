
const request = require('supertest');
const { createApp } = require('../../src/app');
const { Usuario, PERFILES } = require('../../src/domain/Usuario');
const { ControlAcceso } = require('../../src/services/ControlAcceso');
const { InMemoryRepository } = require('../../src/repositories/InMemoryRepository');
const { RepositorioClinica } = require('../../src/repositories/RepositorioClinica');
const { Medicamento } = require('../../src/domain/Medicamento');
const { fixedClock } = require('../../src/clock');

const AHORA = '2026-12-21T10:00:00Z';

function buildApp({ caducidad = '2026-12-31', dosis = 2 } = {}) {
  const veterinario = new Usuario({
    id: 'vet-1',
    nombre: 'Veterinario de prueba',
    login: 'vet1',
    hashClave: 'hash-prueba',
    perfil: PERFILES.VETERINARIO,
  });

  const controlAcceso = new ControlAcceso([veterinario]);

  const animal = {
    id: 'luna',
    nombre: 'Luna',
    estaAbierta: () => true,
    tratamientoEnCurso: () => [{
      idMedicamento: 'med-1',
      dosis,
      tipo: 'TRATAMIENTO',
      estaEnCurso: () => true,
    }],
  };

  const animales = new InMemoryRepository([animal]);

  const medicamento = new Medicamento({
    id: 'med-1',
    nombre: 'Morfina',
    usoControlado: true,
    lote: 'L-24A',
    caducidad,
    stock: 20,
    stockMinimo: 10,
  });

  const repositorioClinica = new RepositorioClinica({
    medicamentos: [medicamento],
  });

  return createApp({
    animales,
    clock: fixedClock(AHORA),
    controlAcceso,
    repositorioClinica,
  });
}

describe('HU-07 · POST /administraciones', () => {
  test('CA1 · devuelve 409 si la dosis no coincide y no se confirma', async () => {
    const response = await request(buildApp())
      .post('/administraciones')
      .set('x-usuario', 'vet-1')
      .send({
        idAnimal: 'luna',
        idMedicamento: 'med-1',
        dosis: 5,
      });

    expect(response.status).toBe(409);
    expect(response.body.reason).toContain('no coincide');
    expect(response.body.reason).toContain('hay que confirmarla');
  });

  test('CA1 · permite registrar la dosis diferente si se confirma expresamente', async () => {
    const response = await request(buildApp())
      .post('/administraciones')
      .set('x-usuario', 'vet-1')
      .send({
        idAnimal: 'luna',
        idMedicamento: 'med-1',
        dosis: 5,
        confirmar: true,
      });

    expect(response.status).toBe(201);
    expect(response.body.dosis).toBe(5);
  });

  test('CA2 · registra la administración y descuenta las unidades consumidas', async () => {
    const response = await request(buildApp())
      .post('/administraciones')
      .set('x-usuario', 'vet-1')
      .send({
        idAnimal: 'luna',
        idMedicamento: 'med-1',
        dosis: 2,
        unidadesConsumidas: 2,
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      idAnimal: 'luna',
      idMedicamento: 'med-1',
      lote: 'L-24A',
      dosis: 2,
      idVeterinario: 'vet-1',
      stockRestante: 18,
      bajoMinimo: false,
    });
    expect(response.body.fechaHora).toBe('2026-12-21T10:00:00.000Z');
  });

  test('CA3 · rechaza un lote caducado', async () => {
    const app = buildApp({ caducidad: '2026-10-31' });

    const response = await request(app)
      .post('/administraciones')
      .set('x-usuario', 'vet-1')
      .send({
        idAnimal: 'luna',
        idMedicamento: 'med-1',
        dosis: 2,
      });

    expect(response.status).toBe(400);
    expect(response.body.reason).toBe('LOTE_CADUCADO');
  });
});
