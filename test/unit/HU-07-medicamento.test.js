
const { Medicamento } = require('../../src/domain/Medicamento');

describe('Medicamento', () => {
  let medicamento;

  beforeEach(() => {
    medicamento = new Medicamento({
      id: 'MED-01',
      nombre: 'Amoxicilina',
      usoControlado: false,
      lote: 'L-001',
      caducidad: '2027-12-31',
      stock: 20,
      stockMinimo: 5,
    });
  });

  describe('estaCaducada', () => {
    test('no está caducada si la fecha es anterior a su caducidad', () => {
      expect(medicamento.estaCaducada('2027-12-30')).toBe(false);
    });

    test('no está caducada el mismo día de caducidad, aunque se compruebe más tarde', () => {
  expect(
    medicamento.estaCaducada('2027-12-31T10:00:00')
  ).toBe(false);
});

    test('está caducada si la fecha es posterior a su caducidad', () => {
      expect(medicamento.estaCaducada('2028-01-01')).toBe(true);
    });
  });

  describe('descontar', () => {
    test('descuenta correctamente el stock', () => {
      medicamento.descontar(5);
      expect(medicamento.stock).toBe(15);
    });

    test('permite que el stock llegue a cero', () => {
      medicamento.descontar(20);
      expect(medicamento.stock).toBe(0);
    });

    test('no permite descontar más stock del disponible', () => {
      expect(() => medicamento.descontar(21)).toThrow();
      expect(medicamento.stock).toBe(20);
    });

    test('no permite descontar cero o cantidades negativas', () => {
      expect(() => medicamento.descontar(0)).toThrow();
      expect(() => medicamento.descontar(-1)).toThrow();
    });
  });

  describe('estaBajoMinimo', () => {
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

  describe('fijarMinimo', () => {
    test('actualiza el stock mínimo', () => {
      medicamento.fijarMinimo(10);
      expect(medicamento.stockMinimo).toBe(10);
    });

    test('no permite un stock mínimo negativo', () => {
      expect(() => medicamento.fijarMinimo(-1)).toThrow();
    });
  });
});
