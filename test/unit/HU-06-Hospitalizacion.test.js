const Hospitalizacion = require('../../src/domain/Hospitalizacion');

const ahora = new Date('2026-12-10T10:00:00Z');

describe('Hospitalizacion', () => {
  test('crea una hospitalización válida', () => {
    const h = new Hospitalizacion({ idAnimal: 'luna', numeroBox: 8, fechaIngreso: ahora });
    expect(h.idAnimal).toBe('luna');
    expect(h.numeroBox).toBe(8);
    expect(h.fechaIngreso).toBe(ahora); //comprueba que se ha guardado todo en su sitio
  });

  test('rechaza un animal sin id', () => {
    expect(() => new Hospitalizacion({ numeroBox: 1, fechaIngreso: ahora })).toThrow();
  });

  test('rechaza un box fuera de 1 a 8', () => {
    expect(() => new Hospitalizacion({ idAnimal: 'luna', numeroBox: 0, fechaIngreso: ahora })).toThrow();
    expect(() => new Hospitalizacion({ idAnimal: 'luna', numeroBox: 9, fechaIngreso: ahora })).toThrow();
  });

  test('rechaza una hospitalización sin fecha de ingreso', () => {
    expect(() => new Hospitalizacion({ idAnimal: 'luna', numeroBox: 1 })).toThrow();
  });
});