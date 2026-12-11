
const { Animal, ESTADOS_FICHA } = require('../../src/domain/Animal');

function crearAnimal(datos = {}) {
  return new Animal({
    id: 'animal-1',
    nombre: 'Luna',
    especie: 'Perro',
    raza: 'Labrador',
    fechaNacimiento: '2022-05-10',
    sexo: 'Hembra',
    peso: 20,
    propietarioResponsable: { id: 'prop-1', nombre: 'Ana' },
    custodiaCompartida: null,
    ...datos,
  });
}

describe('Animal', () => {
  test('se crea con un propietario responsable', () => {
    const animal = crearAnimal();

    expect(animal.propietarioResponsable.nombre).toBe('Ana');
    expect(animal.custodiaCompartida).toBeNull();
  });

  test('se crea con custodia compartida', () => {
    const segundo = { id: 'prop-2', nombre: 'Luis' };

    const animal = crearAnimal({
      custodiaCompartida: segundo,
    });

    expect(animal.custodiaCompartida).toBe(segundo);
  });

  test('no permite crear un animal sin propietario responsable', () => {
    expect(() => crearAnimal({
      propietarioResponsable: null,
    })).toThrow();
  });

  test('una ficha nueva está abierta', () => {
    const animal = crearAnimal();

    expect(animal.estaAbierta()).toBe(true);
  });

  test('una ficha cerrada no está abierta', () => {
    const animal = crearAnimal({
      estadoFicha: ESTADOS_FICHA.CERRADA,
      fechaCierre: '2026-01-15',
    });

    expect(animal.estaAbierta()).toBe(false);
  });

  test('cerrarFicha cambia el estado y guarda la fecha', () => {
    const animal = crearAnimal();

    animal.cerrarFicha('2026-02-01');

    expect(animal.estadoFicha).toBe(ESTADOS_FICHA.CERRADA);
    expect(animal.fechaCierre).toEqual(new Date('2026-02-01'));
  });

  test('no permite cerrar una ficha que ya está cerrada', () => {
    const animal = crearAnimal({
      estadoFicha: ESTADOS_FICHA.CERRADA,
      fechaCierre: '2026-01-15',
    });

    expect(() => animal.cerrarFicha('2026-02-01')).toThrow();
  });

  test('cambiarPropietario sustituye al responsable', () => {
    const animal = crearAnimal();
    const nuevo = { id: 'prop-3', nombre: 'Marta' };

    animal.cambiarPropietario(nuevo);

    expect(animal.propietarioResponsable).toBe(nuevo);
  });

  test('cambiarPropietario conserva la custodia compartida', () => {
    const segundo = { id: 'prop-2', nombre: 'Luis' };
    const animal = crearAnimal({
      custodiaCompartida: segundo,
    });

    animal.cambiarPropietario({
      id: 'prop-3',
      nombre: 'Marta',
    });

    expect(animal.custodiaCompartida).toBe(segundo);
  });

  test('conserva el historial al cambiar el propietario', () => {
    const entrada = { id: 'hist-1' };
    const animal = crearAnimal({
      historial: [entrada],
    });

    animal.cambiarPropietario({
      id: 'prop-3',
      nombre: 'Marta',
    });

    expect(animal.historial).toContain(entrada);
  });

  test('añade una entrada al historial', () => {
    const animal = crearAnimal();
    const entrada = { id: 'hist-1' };

    animal.anadirEntrada(entrada);

    expect(animal.historial).toContain(entrada);
  });
});
