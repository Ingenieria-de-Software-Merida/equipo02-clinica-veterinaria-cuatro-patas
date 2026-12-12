const { BusinessRuleError } = require('../domain/BusinessRuleError');
const Hospitalizacion = require('../domain/Hospitalizacion');
const { AdministracionControlada } = require('../domain/AdministracionControlada');
const { ERRORES } = require('../errors');

function rechazar(error) {
  throw new BusinessRuleError(error.status, error.reason);
}

/**
 * Gestor de atención (SDD 2.4, GestorAtencion). Coordina el animal y el repositorio de
 * hospitalizaciones; la regla de los 8 boxes (RN-10) está en RepositorioHospitalizaciones.
 */
class GestorAtencion {
  constructor({
    animales,
    hospitalizaciones,
    clock,
    controlAcceso,
    repositorioClinica,
  }) {
    this.animales = animales;
    this.hospitalizaciones = hospitalizaciones;
    this.clock = clock;
    this.controlAcceso = controlAcceso;
    this.repositorioClinica = repositorioClinica;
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
      idAnimal,
      numeroBox,
      fechaIngreso: this.clock.now(),
    });

    if (this.hospitalizaciones.guardar(hospitalizacion) === 'BOX_OCUPADO') {
      rechazar(ERRORES.SIN_BOX_LIBRE);
    }

    return hospitalizacion;
  }

  /**
   * Registra una administración controlada (SDD 2.4, registrarAdministracion).
   * Comprueba el permiso del veterinario (RN-18), que el animal exista y tenga
   * la ficha abierta, y que el lote del medicamento no esté caducado.
   * Si la operación es correcta, registra la administración y descuenta el stock.
   */
  registrarAdministracion({ idAnimal, idMedicamento, dosis, idUsuario }) {
    // RN-18: solo los veterinarios pueden registrar administraciones.
    const usuario = this.controlAcceso.obtenerUsuario(idUsuario);

    if (!this.controlAcceso.comprobarPermiso(usuario, 'POST /administraciones')) {
      rechazar(ERRORES.SIN_PERMISO);
    }

    const animal = this.animales.findById(idAnimal);

    if (!animal) {
      rechazar(ERRORES.ANIMAL_NO_EXISTE);
    }

    if (!animal.estaAbierta()) {
      rechazar(ERRORES.FICHA_CERRADA);
    }

    const medicamento = this.repositorioClinica.buscarMedicamento(idMedicamento);

    if (!medicamento) {
      throw new BusinessRuleError(404, 'MEDICAMENTO_NO_EXISTE');
    }

    // CA3: no se permite administrar un medicamento de un lote caducado.
    if (medicamento.estaCaducada(this.clock.now())) {
      throw new BusinessRuleError(409, 'LOTE_CADUCADO');
    }

    if (typeof dosis !== 'number' || !Number.isFinite(dosis) || dosis <= 0) {
      throw new Error('La dosis debe ser un número positivo');
    }

    // CA2: se registra la administración y se descuenta la cantidad del stock.
    const administracion = new AdministracionControlada({
      fechaHora: this.clock.now(),
      dosis,
      lote: medicamento.lote,
      animal,
      medicamento,
      veterinario: usuario,
    });

    this.repositorioClinica.descontarStock(idMedicamento, dosis);
    this.repositorioClinica.registrarAdministracion(administracion);

    return administracion;
  }
}

module.exports = { GestorAtencion };
