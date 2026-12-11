
const { RepositorioAnimales } = require('../../src/repositories/RepositorioAnimales');
const { Animal } = require('../../src/domain/Animal');

function crearAnimal() {
  return new Animal({
    id: 'animal-1',
    nombre: 'Luna',
    especie: 'Perro',
    raza: 'Labrador',
    fechaNacimiento: '2022-05-10',
    sexo: 'Hembra',
    peso: 20,
    chip: 'CHIP123',
    propietarioResponsable: {
      id: 'prop-1',
      nombre: 'Ana',
    },
    custodiaCompartida: {
      id: 'prop-2',
      nombre: 'Luis',
    },
  });
}

describe('RepositorioAnimales', () => {
  let repositorio;

  beforeEach(() => {
    repositorio = new RepositorioAnimales();
  });

  test('guarda y busca un animal por su id', () => {
    const animal = crearAnimal();

    repositorio.guardar(animal);

    expect(repositorio.buscarPorId('animal-1')).toBe(animal);
  });

  test('lanza ANIMAL_NO_EXISTE si el animal no existe', () => {
    expect(() => repositorio.buscarPorId('inexistente'))
      .toThrow(expect.objectContaining({
        code: 'ANIMAL_NO_EXISTE',
      }));
  });

  test('busca animales por nombre', () => {
    repositorio.guardar(crearAnimal());

    expect(repositorio.buscar('Luna')).toHaveLength(1);
  });

  test('busca animales por chip', () => {
    repositorio.guardar(crearAnimal());

    expect(repositorio.buscar('CHIP123')).toHaveLength(1);
  });

  test('busca animales por el propietario responsable', () => {
    repositorio.guardar(crearAnimal());

    expect(repositorio.buscar('Ana')).toHaveLength(1);
  });

  test('busca animales por el propietario con custodia compartida', () => {
    repositorio.guardar(crearAnimal());

    expect(repositorio.buscar('Luis')).toHaveLength(1);
  });

  test('guarda los dos propietarios', () => {
    repositorio.guardar(crearAnimal());

    expect(repositorio.propietarios.has('prop-1')).toBe(true);
    expect(repositorio.propietarios.has('prop-2')).toBe(true);
  });

  test('añade una entrada al historial del animal', () => {
    const animal = crearAnimal();
    repositorio.guardar(animal);

    const entrada = { id: 'hist-1' };
    repositorio.anadirEntrada('animal-1', entrada);

    expect(animal.historial).toContain(entrada);
  });
});
