
const { RepositorioClinica } = require('../../src/repositories/RepositorioClinica');
const { Medicamento } = require('../../src/domain/Medicamento');
const {
  AdministracionControlada
} = require('../../src/domain/AdministracionControlada');

describe('RepositorioClinica - HU-07', () => {
  const crearMedicamento = (datos = {}) =>
    new Medicamento({
      id: 'M1',
      nombre: 'Medicamento de prueba',
      usoControlado: true,
      lote: 'LOTE-001',
      caducidad: '2027-12-31',
      stock: 10,
      stockMinimo: 3,
      ...datos
    });

  const crearAdministracion = (datos = {}) =>
    new AdministracionControlada({
      fechaHora: '2026-12-10T10:30:00',
      dosis: 2,
      lote: 'LOTE-001',
      animal: { id: 'A1' },
      medicamento: { id: 'M1' },
      veterinario: { id: 'V1' },
      ...datos
    });

  let repositorio;

  beforeEach(() => {
    repositorio = new RepositorioClinica({
      medicamentos: [crearMedicamento()]
    });
  });

  describe('buscarMedicamento', () => {
    test('devuelve el medicamento por su ID', () => {
      expect(repositorio.buscarMedicamento('M1').nombre)
        .toBe('Medicamento de prueba');
    });

    test('devuelve null si el medicamento no existe', () => {
      expect(repositorio.buscarMedicamento('NO-EXISTE'))
        .toBeNull();
    });
  });

  describe('registrarAdministracion', () => {
    test('guarda una administración y le asigna un ID', () => {
      const administracion = crearAdministracion();

      const guardada =
        repositorio.registrarAdministracion(administracion);

      expect(guardada.id).toBeDefined();
      expect(
        repositorio.administraciones.findById(guardada.id)
      ).toBe(guardada);
    });

    test('permite guardar otra administración distinta para el mismo animal y medicamento', () => {
      const primera = crearAdministracion({
        fechaHora: '2026-12-10T10:30:00',
        dosis: 2
      });

      const segunda = crearAdministracion({
        fechaHora: '2026-12-10T11:30:00',
        dosis: 5
      });

      const guardadaPrimera =
        repositorio.registrarAdministracion(primera);

      const guardadaSegunda =
        repositorio.registrarAdministracion(segunda);

      expect(guardadaPrimera.id).not.toBe(guardadaSegunda.id);
      expect(
        repositorio.administraciones.findAll()
      ).toHaveLength(2);
    });

    test('rechaza registrar otra administración con un ID ya utilizado', () => {
      const primera = crearAdministracion();
      primera.id = 'ADM-1';

      repositorio.registrarAdministracion(primera);

      const segunda = crearAdministracion({ dosis: 5 });
      segunda.id = 'ADM-1';

      expect(() =>
        repositorio.registrarAdministracion(segunda)
      ).toThrow('La administración ya está registrada y no se puede modificar');
    });

    test('los campos de una administración guardada están congelados', () => {
      const administracion = crearAdministracion();

      const guardada =
        repositorio.registrarAdministracion(administracion);

      expect(Object.isFrozen(guardada)).toBe(true);
    });

    test('rechaza guardar un objeto que no sea AdministracionControlada', () => {
      expect(() =>
        repositorio.registrarAdministracion({
          fechaHora: new Date(),
          dosis: 2
        })
      ).toThrow('La administración no es válida');
    });
  });

  describe('descontarStock', () => {
    test('descuenta correctamente el stock', () => {
      const medicamento =
        repositorio.descontarStock('M1', 4);

      expect(medicamento.stock).toBe(6);
    });

    test('permite que el stock llegue exactamente a cero', () => {
      const medicamento =
        repositorio.descontarStock('M1', 10);

      expect(medicamento.stock).toBe(0);
    });

    test('rechaza dejar el stock por debajo de cero', () => {
      expect(() =>
        repositorio.descontarStock('M1', 11)
      ).toThrow('No hay stock suficiente');

      expect(repositorio.buscarMedicamento('M1').stock).toBe(10);
    });

    test('rechaza una cantidad negativa', () => {
      expect(() =>
        repositorio.descontarStock('M1', -2)
      ).toThrow();

      expect(repositorio.buscarMedicamento('M1').stock).toBe(10);
    });

    test('rechaza una cantidad igual a cero', () => {
      expect(() =>
        repositorio.descontarStock('M1', 0)
      ).toThrow();
    });

    test('rechaza una cantidad no entera', () => {
      expect(() =>
        repositorio.descontarStock('M1', 1.5)
      ).toThrow();
    });

    test('rechaza descontar stock de un medicamento inexistente', () => {
      expect(() =>
        repositorio.descontarStock('NO-EXISTE', 2)
      ).toThrow('El medicamento no existe');
    });
  });

  describe('bajoMinimo', () => {
    test('devuelve los medicamentos cuyo stock está por debajo del mínimo', () => {
      const repositorioConDosMedicamentos =
        new RepositorioClinica({
          medicamentos: [
            crearMedicamento({ id: 'M1', stock: 2, stockMinimo: 3 }),
            crearMedicamento({ id: 'M2', stock: 8, stockMinimo: 3 })
          ]
        });

      const resultado = repositorioConDosMedicamentos.bajoMinimo();

      expect(resultado).toHaveLength(1);
      expect(resultado[0].id).toBe('M1');
    });
  });
});
