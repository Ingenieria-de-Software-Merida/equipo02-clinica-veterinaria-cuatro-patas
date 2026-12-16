
const { RepositorioClinica } = require('../../src/repositories/RepositorioClinica');
const { AdministracionControlada } = require('../../src/domain/AdministracionControlada');

describe('RepositorioClinica - HU-07', () => {
  const crearMedicamento = (datos = {}) => ({
    id: 'med-1',
    nombre: 'Morfina',
    usoControlado: true,
    lote: 'L-24A',
    caducidad: '2026-12-31',
    stock: 20,
    stockMinimo: 10,
    ...datos,
  });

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

  let repositorio;

  beforeEach(() => {
    repositorio = new RepositorioClinica({
      medicamentos: [crearMedicamento()],
    });
  });

  describe('buscarMedicamento', () => {
    test('encuentra un medicamento por su ID', () => {
      const medicamento = repositorio.buscarMedicamento('med-1');

      expect(medicamento).toBeDefined();
      expect(medicamento.nombre).toBe('Morfina');
    });

    test('devuelve null si el medicamento no existe', () => {
      expect(repositorio.buscarMedicamento('no-existe')).toBeNull();
    });
  });

  describe('registrarAdministracion', () => {
    test('guarda una administración y le asigna un ID', () => {
      const administracion = crearAdministracion({ id: undefined });

      const guardada = repositorio.registrarAdministracion(administracion);

      expect(guardada.id).toBe(1);
      expect(guardada.idAnimal).toBe('luna');
      expect(guardada.idMedicamento).toBe('med-1');
      expect(guardada.idVeterinario).toBe('vet-1');
    });

    test('permite guardar otra administración distinta para el mismo animal y medicamento', () => {
      const primera = crearAdministracion({ id: undefined });
      const segunda = crearAdministracion({
        id: undefined,
        fechaHora: '2026-12-21T11:00:00',
      });

      const guardadaPrimera = repositorio.registrarAdministracion(primera);
      const guardadaSegunda = repositorio.registrarAdministracion(segunda);

      expect(guardadaPrimera.id).toBe(1);
      expect(guardadaSegunda.id).toBe(2);
    });

    test('rechaza registrar otra administración con un ID ya utilizado', () => {
      repositorio.registrarAdministracion(crearAdministracion());

      const repetida = crearAdministracion({
        id: 1,
        fechaHora: '2026-12-21T11:00:00',
      });

      expect(() =>
        repositorio.registrarAdministracion(repetida)
      ).toThrow('La administración ya está registrada y no se puede modificar');
    });

    test('rechaza un objeto que no sea una administración controlada', () => {
      expect(() =>
        repositorio.registrarAdministracion({})
      ).toThrow('La administración no es válida');
    });

    test('los campos de una administración guardada no se pueden modificar', () => {
  const guardada = repositorio.registrarAdministracion(
    crearAdministracion()
  );

  expect(Object.isFrozen(guardada)).toBe(true);

  const dosisOriginal = guardada.dosis;
  guardada.dosis = 5;

  expect(guardada.dosis).toBe(dosisOriginal);
});
  });

  describe('descontarStock', () => {
    test('descuenta correctamente el stock', () => {
      const medicamento = repositorio.descontarStock('med-1', 2);

      expect(medicamento.stock).toBe(18);
    });

    test('rechaza descontar una cantidad mayor que el stock', () => {
      expect(() =>
        repositorio.descontarStock('med-1', 21)
      ).toThrow('No hay stock suficiente');

      expect(repositorio.buscarMedicamento('med-1').stock).toBe(20);
    });

    test('rechaza una cantidad igual a cero', () => {
      expect(() =>
        repositorio.descontarStock('med-1', 0)
      ).toThrow();
    });

    test('rechaza una cantidad negativa', () => {
      expect(() =>
        repositorio.descontarStock('med-1', -2)
      ).toThrow();
    });

    test('rechaza una cantidad que no sea entera', () => {
      expect(() =>
        repositorio.descontarStock('med-1', 1.5)
      ).toThrow();
    });

    test('rechaza descontar stock de un medicamento inexistente', () => {
      expect(() =>
        repositorio.descontarStock('no-existe', 2)
      ).toThrow('El medicamento no existe');
    });
  });

  describe('bajoMinimo', () => {
    test('devuelve los medicamentos cuyo stock está por debajo del mínimo', () => {
      repositorio.descontarStock('med-1', 11);

      const resultado = repositorio.bajoMinimo();

      expect(resultado).toHaveLength(1);
      expect(resultado[0].id).toBe('med-1');
      expect(resultado[0].stock).toBe(9);
    });

    test('no devuelve medicamentos cuyo stock está en el mínimo', () => {
      repositorio.descontarStock('med-1', 10);

      expect(repositorio.bajoMinimo()).toHaveLength(0);
    });
  });
});
