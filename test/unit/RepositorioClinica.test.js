const { RepositorioClinica } = require('../../src/repositories/RepositorioClinica');
const { Medicamento } = require('../../src/domain/Medicamento');
const {
  AdministracionControlada,
} = require('../../src/domain/AdministracionControlada');

describe('RepositorioClinica - HU-07', () => {
  let repositorio;

  const crearMedicamento = (datos = {}) =>
    new Medicamento({
      id: 'M1',
      nombre: 'Medicamento A',
      usoControlado: true,
      lote: 'LOTE-001',
      caducidad: '2027-12-31',
      stock: 10,
      stockMinimo: 3,
      ...datos,
    });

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

  beforeEach(() => {
    repositorio = new RepositorioClinica({
      medicamentos: [crearMedicamento()],
    });
  });

  test('busca un medicamento por su identificador', () => {
    const medicamento = repositorio.buscarMedicamento('M1');

    expect(medicamento).not.toBeNull();
    expect(medicamento.nombre).toBe('Medicamento A');
  });

  test('devuelve null si el medicamento no existe', () => {
    expect(repositorio.buscarMedicamento('M99')).toBeNull();
  });

  test('registra una administración', () => {
    const administracion = crearAdministracion();

    const guardada = repositorio.registrarAdministracion(administracion);

    expect(guardada).toBe(administracion);
    expect(guardada.id).toBeDefined();
  });

  test('no permite registrar un objeto que no sea una administración', () => {
    expect(() =>
      repositorio.registrarAdministracion({ fechaHora: '2026-12-09' })
    ).toThrow();
  });

  test('descuenta stock de un medicamento', () => {
    const medicamento = repositorio.descontarStock('M1', 3);

    expect(medicamento.stock).toBe(7);
  });

  test('permite dejar el stock exactamente en cero', () => {
    repositorio.descontarStock('M1', 10);

    expect(repositorio.buscarMedicamento('M1').stock).toBe(0);
  });

  test('rechaza descontar más unidades de las disponibles', () => {
    expect(() => repositorio.descontarStock('M1', 11)).toThrow(
      'No hay stock suficiente'
    );
  });

  test('rechaza descontar una cantidad no válida', () => {
    expect(() => repositorio.descontarStock('M1', 0)).toThrow();
  });

  test('rechaza descontar stock de un medicamento inexistente', () => {
    expect(() => repositorio.descontarStock('M99', 1)).toThrow(
      'El medicamento no existe'
    );
  });

  test('devuelve los medicamentos por debajo del stock mínimo', () => {
    repositorio.descontarStock('M1', 8);

    const resultado = repositorio.bajoMinimo();

    expect(resultado).toHaveLength(1);
    expect(resultado[0].id).toBe('M1');
  });

  test('no devuelve medicamentos que no estén por debajo del mínimo', () => {
    expect(repositorio.bajoMinimo()).toHaveLength(0);
  });
});
