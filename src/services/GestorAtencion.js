const { BusinessRuleError } = require('../domain/BusinessRuleError');
const Hospitalizacion = require('../domain/Hospitalizacion');
const { ERRORES } = require('../errors');

function rechazar(error) {
  throw new BusinessRuleError(error.status, error.reason);
}

/**
 * Gestor de atención (SDD 2.4, GestorAtencion). Coordina el animal y el repositorio de
 * hospitalizaciones; la regla de los 8 boxes (RN-10) está en RepositorioHospitalizaciones.
 */
class GestorAtencion {
  constructor({ animales, hospitalizaciones, clock }) {
    this.animales = animales;
    this.hospitalizaciones = hospitalizaciones;
    this.clock = clock;
  }

  /**
   * Hospitaliza al animal en el primer box libre (SDD 2.4, hospitalizar; secuencia 3).
   * Rechaza con ANIMAL_NO_EXISTE (404), FICHA_CERRADA (409) o SIN_BOX_LIBRE (409),
   * en ese orden. Si rechaza, no guarda nada.
   */
  hospitalizar({ idAnimal }) {
    const animal = this.animales.findById(idAnimal);
    if (!animal) {
      rechazar(ERRORES.ANIMAL_NO_EXISTE);
    }
    if (!animal.estaAbierta()) {
      rechazar(ERRORES.FICHA_CERRADA);
    }

    const numeroBox = this.hospitalizaciones.buscarBoxLibre();
    if (numeroBox === undefined) {
      rechazar(ERRORES.SIN_BOX_LIBRE);
    }

    const hospitalizacion = new Hospitalizacion({
      idAnimal, numeroBox, fechaIngreso: this.clock.now(),
    });
    if (this.hospitalizaciones.guardar(hospitalizacion) === 'BOX_OCUPADO') {
      rechazar(ERRORES.SIN_BOX_LIBRE);
    }
    return hospitalizacion;
  }
}

module.exports = { GestorAtencion };