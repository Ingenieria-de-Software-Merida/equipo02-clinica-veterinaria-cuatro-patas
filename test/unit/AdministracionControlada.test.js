const {
  AdministracionControlada,
} = require('../../src/domain/AdministracionControlada');

describe('AdministracionControlada', () => {
  const crearAdministracion = (datos = {}) =>
    new AdministracionControlada({
      fechaHora: '2026-12-09T10:30:00',
      dosis: 2.5,
      lote: 'LOTE-001',
      animal: { id: 'A1' },
      medicamento: { id: 'M1' },
      veterinario: { id: 'U1' },
      ...datos,
    });

  test('crea una administración con sus datos y relaciones', () => {
    const administracion = crearAdministracion();

    expect(administracion.fechaHora).toBeInstanceOf(Date);
    expect(administracion.dosis).toBe(2.5);
    expect(administracion.lote).toBe('LOTE-001');
    expect(administracion.animal.id).toBe('A1');
    expect(administracion.medicamento.id).toBe('M1');
    expect(administracion.veterinario.id).toBe('U1');
  });

  test('rechaza una fecha no válida', () => {
    expect(() => crearAdministracion({
      fechaHora: 'fecha incorrecta',
    })).toThrow();
  });

  test('rechaza una dosis no positiva', () => {
    expect(() => crearAdministracion({
      dosis: 0,
    })).toThrow();
  });

  test('rechaza una dosis que no sea numérica', () => {
    expect(() => crearAdministracion({
      dosis: '2.5',
    })).toThrow();
  });

  test('rechaza un lote vacío', () => {
    expect(() => crearAdministracion({
      lote: '',
    })).toThrow();
  });

  test('rechaza relaciones que faltan', () => {
    expect(() => crearAdministracion({
      animal: null,
    })).toThrow();
  });
});
