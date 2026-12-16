
const {
  AdministracionControlada
} = require('../../src/domain/AdministracionControlada');

describe('AdministracionControlada', () => {
  const crearAdministracion = (datos = {}) =>
    new AdministracionControlada({
      id: 1,
      idAnimal: 'A1',
      idMedicamento: 'M1',
      idVeterinario: 'V1',
      fechaHora: '2026-12-10T10:30:00',
      dosis: 2.5,
      lote: 'LOTE-001',
      ...datos,
    });

  test('crea una administración con sus datos', () => {
    const administracion = crearAdministracion();

    expect(administracion.id).toBe(1);
    expect(administracion.fechaHora).toEqual(
      new Date('2026-12-10T10:30:00')
    );
    expect(administracion.dosis).toBe(2.5);
    expect(administracion.lote).toBe('LOTE-001');
    expect(administracion.idAnimal).toBe('A1');
    expect(administracion.idMedicamento).toBe('M1');
    expect(administracion.idVeterinario).toBe('V1');
    expect(administracion.idCorrige).toBeNull();
  });

  test('rechaza una fecha no válida', () => {
    expect(() =>
      crearAdministracion({ fechaHora: 'fecha incorrecta' })
    ).toThrow();
  });

  test('rechaza una dosis no positiva', () => {
    expect(() =>
      crearAdministracion({ dosis: 0 })
    ).toThrow();

    expect(() =>
      crearAdministracion({ dosis: -2 })
    ).toThrow();
  });

  test('rechaza una dosis que no sea numérica', () => {
    expect(() =>
      crearAdministracion({ dosis: 'dos' })
    ).toThrow();
  });

  test('rechaza un lote vacío', () => {
    expect(() =>
      crearAdministracion({ lote: ' ' })
    ).toThrow();
  });

  test('rechaza si falta el animal', () => {
    expect(() =>
      crearAdministracion({ idAnimal: null })
    ).toThrow();
  });

  test('rechaza si falta el medicamento', () => {
    expect(() =>
      crearAdministracion({ idMedicamento: null })
    ).toThrow();
  });

  test('rechaza si falta el veterinario', () => {
    expect(() =>
      crearAdministracion({ idVeterinario: null })
    ).toThrow();
  });

  test('permite indicar qué administración corrige', () => {
    const administracion = crearAdministracion({ idCorrige: 3 });

    expect(administracion.idCorrige).toBe(3);
  });
});
