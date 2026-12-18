
const request = require('supertest');
const { createApp } = require('../../src/app');
const { Usuario, PERFILES } = require('../../src/domain/Usuario');
const { ControlAcceso } = require('../../src/services/ControlAcceso');
const { RepositorioAnimales } = require('../../src/repositories/RepositorioAnimales');
const { RepositorioClinica } = require('../../src/repositories/RepositorioClinica');
const { Medicamento } = require('../../src/domain/Medicamento');
const { Animal } = require('../../src/domain/Animal');
const { Propietario, CANALES_AVISO } = require('../../src/domain/Propietario');
const { EntradaHistorial } = require('../../src/domain/EntradaHistorial');
const { fixedClock } = require('../../src/clock');

const AHORA = '2026-12-21T10:00:00Z';

function buildApp({
  caducidad = '2026-12-31',
  dosis = 2,
  perfil = PERFILES.VETERINARIO,
  stock = 20,
} = {}) {
  const usuario = new Usuario({
    id: 'vet-1',
    nombre: 'Usuario de prueba',
    login: 'usuario1',
    hashClave: 'hash-prueba',
    perfil,
  });

  const controlAcceso = new ControlAcceso([usuario]);

  const propietario = new Propietario({
    id: 'prop-1',
    nombre: 'Propietario de Luna',
    telefono: '600123456',
    canalAviso: CANALES_AVISO.LLAMADA,
  });

  const tratamiento = new EntradaHistorial({
    id: 'entrada-1',
    idAnimal: 'luna',
    idVeterinario: 'vet-1',
    tipo: 'TRATAMIENTO',
    fecha: AHORA,
    descripcion: 'Tratamiento con morfina',
    idMedicamento: 'med-1',
    dosis,
    enCurso: true,
    importe: 0,
  });

  const animal = new Animal({
    id: 'luna',
    nombre: 'Luna',
    especie: 'PERRO',
    raza: 'Labrador',
    fechaNacimiento: '2022-01-01',
    sexo: 'HEMBRA',
    peso: 20,
    propietarioResponsable: propietario,
    historial: [tratamiento],
  });

  const animales = new RepositorioAnimales();
  animales.guardar(animal);

  const medicamento = new Medicamento({
    id: 'med-1',
    nombre: 'Morfina',
    usoControlado: true,
    lote: 'L-24A',
    caducidad,
    stock,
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

  test('CA2 · devuelve bajoMinimo true cuando el stock restante es inferior a 10', async () => {
    const response = await request(buildApp({ stock: 11 }))
      .post('/administraciones')
      .set('x-usuario', 'vet-1')
      .send({
        idAnimal: 'luna',
        idMedicamento: 'med-1',
        dosis: 2,
        unidadesConsumidas: 2,
      });

    expect(response.status).toBe(201);
    expect(response.body.stockRestante).toBe(9);
    expect(response.body.bajoMinimo).toBe(true);
  });

  test('CA3 · rechaza un lote caducado', async () => {
    const response = await request(buildApp({ caducidad: '2026-10-31' }))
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

  test('Devuelve 403 si un auxiliar intenta registrar una administración', async () => {
    const response = await request(buildApp({ perfil: PERFILES.AUXILIAR }))
      .post('/administraciones')
      .set('x-usuario', 'vet-1')
      .send({
        idAnimal: 'luna',
        idMedicamento: 'med-1',
        dosis: 2,
      });

    expect(response.status).toBe(403);
    expect(response.body.reason).toBeTruthy();
  });
});
