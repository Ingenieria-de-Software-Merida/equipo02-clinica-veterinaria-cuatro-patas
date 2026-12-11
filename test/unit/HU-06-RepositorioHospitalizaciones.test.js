const Hospitalizacion = require('../../src/domain/Hospitalizacion');
const RepositorioHospitalizaciones = require('../../src/repositories/RepositorioHospitalizaciones');

const ahora = new Date('2026-12-10T10:00:00Z');
const ingreso = (idAnimal, numeroBox) =>
  new Hospitalizacion({ idAnimal, numeroBox, fechaIngreso: ahora });

describe('RepositorioHospitalizaciones', () => {
  test('con todos los boxes libres, el primero libre es el 1', () => {
    const repo = new RepositorioHospitalizaciones();
    expect(repo.buscarBoxLibre()).toBe(1);
  });

  test('con 7 boxes ocupados, el libre es el 8', () => {
    const repo = new RepositorioHospitalizaciones();
    for (let box = 1; box <= 7; box++) repo.guardar(ingreso(`animal-${box}`, box));
    expect(repo.buscarBoxLibre()).toBe(8);
  });

  test('con los 8 boxes ocupados, no hay ninguno libre', () => {
    const repo = new RepositorioHospitalizaciones();
    for (let box = 1; box <= 8; box++) repo.guardar(ingreso(`animal-${box}`, box));
    expect(repo.buscarBoxLibre()).toBeUndefined();
  });

  test('guarda una hospitalización en un box libre', () => {
    const repo = new RepositorioHospitalizaciones();
    expect(repo.guardar(ingreso('luna', 3))).toBe('GUARDADA');
  });

  test('rechaza guardar en un box ocupado', () => {
    const repo = new RepositorioHospitalizaciones();
    repo.guardar(ingreso('luna', 3));
    expect(repo.guardar(ingreso('rex', 3))).toBe('BOX_OCUPADO');
  });
});