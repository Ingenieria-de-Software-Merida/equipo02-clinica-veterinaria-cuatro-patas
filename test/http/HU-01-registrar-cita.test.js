const request = require('supertest');
const { createApp } = require('../../src/app');
const { Usuario, PERFILES } = require('../../src/domain/Usuario');
const { Animal } = require('../../src/domain/Animal');
const { ControlAcceso } = require('../../src/services/ControlAcceso');
const { RepositorioAnimales } = require('../../src/repositories/RepositorioAnimales');
const { RepositorioCitas } = require('../../src/repositories/RepositorioCitas');
const { ESPECIALIDAD_EXOTICOS } = require('../../src/services/GestorCitas');

// Pruebas HTTP de la HU-01 · Registrar cita en un hueco libre del veterinario adecuado.
// Cada prueba monta su propia app con createApp y sus datos, sin abrir ningún puerto.

function usuario(id, perfil, especialidades = []) {
  return new Usuario({
    id, nombre: id, login: id, hashClave: 'hash', perfil, especialidades,
  });
}

function animal(id, especie) {
  return new Animal({
    id,
    nombre: id,
    especie,
    raza: 'Común',
    fechaNacimiento: '2022-05-10',
    sexo: 'Hembra',
    peso: 10,
    propietarioResponsable: { id: 'prop-1', nombre: 'Ana' },
  });
}

// La cirugía que ocupa el quirófano de 9:00 a 11:00 (la del CA2).
const CIRUGIA_DE_9_A_11 = {
  idAnimal: 'rex', idVeterinario: 'vet-3', tipo: 'CIRUGIA', origen: 'MOSTRADOR', inicio: '2026-11-20T09:00:00', duracion: 120,
};

function buildApp({ veterinarios = ['vet-1', 'vet-2'], citasIniciales = [] } = {}) {
  const usuarios = [usuario('aux-1', PERFILES.AUXILIAR)];
  if (veterinarios.includes('vet-1')) usuarios.push(usuario('vet-1', PERFILES.VETERINARIO));
  if (veterinarios.includes('vet-2')) usuarios.push(usuario('vet-2', PERFILES.VETERINARIO, [ESPECIALIDAD_EXOTICOS]));

  const animales = new RepositorioAnimales();
  animales.guardar(animal('luna', 'Perro'));
  animales.guardar(animal('kiwi', 'Hurón'));

  return createApp({
    controlAcceso: new ControlAcceso(usuarios),
    animales,
    citas: new RepositorioCitas(citasIniciales),
  });
}

// La consulta del CA1. Cada prueba cambia solo lo que necesita.
function cuerpo(cambios = {}) {
  return {
    idAnimal: 'luna', tipo: 'CONSULTA', inicio: '2026-11-20T10:00:00', origen: 'MOSTRADOR', ...cambios,
  };
}

describe('HU-01 · POST /citas', () => {
  test('HU-01 CA1 · responde 201 con la consulta de 10:00 a 10:20', async () => {
    const response = await request(buildApp({ veterinarios: ['vet-1'] }))
      .post('/citas').set('x-usuario', 'aux-1').send(cuerpo());

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: 1,
      idAnimal: 'luna',
      idVeterinario: 'vet-1',
      tipo: 'CONSULTA',
      origen: 'MOSTRADOR',
      inicio: '2026-11-20T10:00:00',
      fin: '2026-11-20T10:20:00',
      estado: 'PROGRAMADA',
    });
  });

  test('HU-01 CA2 · responde 409 con el siguiente hueco si el quirófano está ocupado', async () => {
    const response = await request(buildApp({ veterinarios: ['vet-1'], citasIniciales: [CIRUGIA_DE_9_A_11] }))
      .post('/citas').set('x-usuario', 'aux-1').send(cuerpo({ tipo: 'CIRUGIA', duracion: 60 }));

    expect(response.status).toBe(409);
    expect(response.body.reason).toBe('El quirófano está ocupado en esa franja. Siguiente hueco: 2026-11-20T11:00');
  });

  test('HU-01 CA3 · responde 201 con el hurón citado con el veterinario de exóticos', async () => {
    const response = await request(buildApp())
      .post('/citas').set('x-usuario', 'aux-1').send(cuerpo({ idAnimal: 'kiwi' }));

    expect(response.status).toBe(201);
    expect(response.body.idVeterinario).toBe('vet-2');
  });

  test('HU-01 CA3 · responde 400 si no hay veterinario de exóticos para el hurón', async () => {
    const response = await request(buildApp({ veterinarios: ['vet-1'] }))
      .post('/citas').set('x-usuario', 'aux-1').send(cuerpo({ idAnimal: 'kiwi' }));

    expect(response.status).toBe(400);
    expect(response.body.reason).toBe('No hay ningún veterinario que pueda atender esta especie');
  });

  test('HU-01 · responde 404 si el animal no existe', async () => {
    const response = await request(buildApp())
      .post('/citas').set('x-usuario', 'aux-1').send(cuerpo({ idAnimal: 'nadie' }));

    expect(response.status).toBe(404);
    expect(response.body.reason).toBe('No existe el animal indicado');
  });

  test('HU-01 · responde 401 sin la cabecera x-usuario', async () => {
    const response = await request(buildApp()).post('/citas').send(cuerpo());

    expect(response.status).toBe(401);
  });

  test('HU-01 · responde 403 si quien registra la cita es un veterinario', async () => {
    const response = await request(buildApp())
      .post('/citas').set('x-usuario', 'vet-1').send(cuerpo());

    expect(response.status).toBe(403);
  });
});
