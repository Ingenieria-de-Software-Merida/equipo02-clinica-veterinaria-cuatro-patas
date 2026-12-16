
const {
  AdministracionControlada
} = require('../../src/domain/AdministracionControlada');

describe('AdministracionControlada', () => {
  const crearAdministracion = (datos = {}) =>
  new AdministracionControlada({
    id: 1,
    idAnimal: 'luna',
    idMedicamento: 'med-1',
    idVeterinario: 'vet-1',
    fechaHora: '2026-12-21T10:00:00',
    dosis: 2,
    lote: 'L-24A',
    ...datos,
  });

  test('crea una administración con sus datos', () => {
    const administracion = crearAdministracion();

    expect(administracion.fechaHora).toEqual(
      new Date('2026-12-10T10:30:00')
    );
    expect(administracion.dosis).toBe(2.5);
    expect(administracion.lote).toBe('LOTE-001');
    expect(administracion.animal.id).toBe('A1');
    expect(administracion.medicamento.id).toBe('M1');
    expect(administracion.veterinario.id).toBe('V1');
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
      crearAdministracion({ animal: null })
    ).toThrow();
  });

  test('rechaza si falta el medicamento', () => {
    expect(() =>
      crearAdministracion({ medicamento: null })
    ).toThrow();
  });

  test('rechaza si falta el veterinario', () => {
    expect(() =>
      crearAdministracion({ veterinario: null })
    ).toThrow();
  });
});
