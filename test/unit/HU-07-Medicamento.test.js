
const { Medicamento } = require('../src/domain/Medicamento');

describe('Medicamento', () => {
  let medicamento;

  beforeEach(() => {
    medicamento = new Medicamento({
      id: 'MED-01',
      nombre: 'Antibiótico',
      isoControlado: false,
      lote: 'LOT-001',
      caducidad: '2026-12-31',
      stock: 20,
      stockMinimo: 5,
    });
  });

  describe('estaCaducada()', () => {
    test('no está caducado si la fecha coincide con la caducidad', () => {
      expect(medicamento.estaCaducada('2026-12-31')).toBe(false);
    });

    test('no está caducado antes de su fecha de caducidad', () => {
      expect(medicamento.estaCaducada('2026-12-30')).toBe(false);
    });

    test('está caducado después de su fecha de caducidad', () => {
      expect(medicamento.estaCaducada('2027-01-01')).toBe(true);
    });
  });

  describe('descontar()', () => {
    test('descuenta correctamente unidades del stock', () => {
      medicamento.descontar(5);

      expect(medicamento.stock).toBe(15);
    });

    test('permite que el stock llegue exactamente a cero', () => {
      medicamento.descontar(20);

      expect(medicamento.stock).toBe(0);
    });

    test('no permite descontar más unidades de las disponibles', () => {
      expect(() => medicamento.descontar(21))
        .toThrow('No hay stock suficiente');

      expect(medicamento.stock).toBe(20);
    });

    test('no permite cantidades negativas o cero', () => {
      expect(() => medicamento.descontar(0)).toThrow();
      expect(() => medicamento.descontar(-2)).toThrow();
    });
  });

  describe('estaBajoMinimo()', () => {
    test('devuelve false si el stock está por encima del mínimo', () => {
      expect(medicamento.estaBajoMinimo()).toBe(false);
    });

    test('devuelve false si el stock es igual al mínimo', () => {
      medicamento.stock = 5;

      expect(medicamento.estaBajoMinimo()).toBe(false);
    });

    test('devuelve true si el stock está por debajo del mínimo', () => {
      medicamento.stock = 4;

      expect(medicamento.estaBajoMinimo()).toBe(true);
    });
  });

  describe('fijarMinimo()', () => {
    test('permite establecer un nuevo stock mínimo', () => {
      medicamento.fijarMinimo(10);

      expect(medicamento.stockMinimo).toBe(10);
    });

    test('no permite establecer un mínimo negativo', () => {
      expect(() => medicamento.fijarMinimo(-1)).toThrow();

      expect(medicamento.stockMinimo).toBe(5);
    });
  });
});
