
function fechaComoTexto(fecha) {
  return new Date(fecha).toISOString().slice(0, 10);
}

class RepositorioAnimales {
  constructor() {
    this.animales = new Map();
    this.propietarios = new Map();
    this.vacunasPrevistas = new Map();
  }

  buscarPorId(idAnimal) {
    const animal = this.animales.get(idAnimal);

    if (!animal) {
      const error = new Error('El animal no existe');
      error.code = 'ANIMAL_NO_EXISTE';
      error.reason = 'ANIMAL_NO_EXISTE';
      throw error;
    }

    return animal;
  }

  buscar(texto) {
    const termino = String(texto).toLowerCase();

    return [...this.animales.values()].filter(animal => {
      const coincideNombre =
        animal.nombre.toLowerCase().includes(termino);

      const coincideChip =
        animal.chip &&
        animal.chip.toLowerCase().includes(termino);

      const propietarios = [
        animal.propietarioResponsable,
        animal.custodiaCompartida,
      ].filter(Boolean);

      const coincidePropietario = propietarios.some(propietario =>
        propietario.nombre.toLowerCase().includes(termino)
      );

      return coincideNombre || coincideChip || coincidePropietario;
    });
  }

  guardar(animal) {
    this.animales.set(animal.id, animal);

    this.guardarPropietario(animal.propietarioResponsable);

    if (animal.custodiaCompartida) {
      this.guardarPropietario(animal.custodiaCompartida);
    }

    return animal;
  }

  guardarPropietario(propietario) {
    this.propietarios.set(propietario.id, propietario);
    return propietario;
  }

  anadirEntrada(idAnimal, entrada) {
    const animal = this.buscarPorId(idAnimal);
    animal.anadirEntrada(entrada);
    return entrada;
  }

  guardarVacunaPrevista(vacuna) {
    this.vacunasPrevistas.set(vacuna.id, vacuna);
    return vacuna;
  }

  buscarVacunasPrevistas(fecha) {
    const fechaBuscada = fechaComoTexto(fecha);

    return [...this.vacunasPrevistas.values()].filter(vacuna =>
      fechaComoTexto(vacuna.fechaPrevista) === fechaBuscada
    );
  }
}

module.exports = { RepositorioAnimales };
