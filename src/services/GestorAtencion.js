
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
    const animal = this.buscarAnimal(idAnimal);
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
   * Busca el animal en RepositorioAnimales. Si no existe, el repositorio lanza un error
   * con el código ANIMAL_NO_EXISTE, que aquí se convierte en el rechazo 404 del SDD 2.4.
   */
  buscarAnimal(idAnimal) {
    try {
      return this.animales.buscarPorId(idAnimal);
    } catch (error) {
      if (error.code === ERRORES.ANIMAL_NO_EXISTE.code) {
        rechazar(ERRORES.ANIMAL_NO_EXISTE);
      }
      throw error;
    }
  }

  /**
   * Registra una administración controlada.
   * Comprueba el permiso, el animal, la ficha, el lote y la dosis prescrita.
   */
  registrarAdministracion({
    idAnimal,
    idMedicamento,
    dosis,
    unidadesConsumidas = 1,
    idUsuario,
    confirmar = false,
  }) {
    // Comprobar que el usuario tiene permiso para registrar administraciones.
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

    if (typeof dosis !== 'number' || !Number.isFinite(dosis) || dosis <= 0) {
      throw new Error('La dosis debe ser un número positivo');
    }

    if (!Number.isInteger(unidadesConsumidas) || unidadesConsumidas <= 0) {
      throw new Error('Las unidades consumidas deben ser un entero positivo');
    }

    // CA3: no se permite administrar un medicamento de un lote caducado.
    if (medicamento.estaCaducada(this.clock.now())) {
      throw new BusinessRuleError(400, 'LOTE_CADUCADO');
    }

    // CA1: buscar un tratamiento en curso del mismo medicamento por nombre.
    const tratamientos = animal.tratamientoEnCurso();

    const prescripcion = tratamientos.find((entrada) => {
      const medicamentoPrescrito = this.repositorioClinica.buscarMedicamento(
        entrada.idMedicamento
      );

      return (
        medicamentoPrescrito &&
        medicamentoPrescrito.nombre === medicamento.nombre
      );
    });

    if (!prescripcion) {
      rechazar(ERRORES.SIN_PRESCRIPCION);
    }

    // Si la dosis no coincide, se necesita confirmación expresa.
    if (dosis !== prescripcion.dosis && confirmar !== true) {
      throw new BusinessRuleError(
        409,
        `DOSIS_NO_COINCIDE: La dosis indicada (${dosis} ml) no coincide con la prescrita (${prescripcion.dosis} ml) para el animal ${animal.id} (${animal.nombre}). hay que confirmarla`
      );
    }

    // CA2: se registra la administración y se descuenta el stock.
    const administracion = new AdministracionControlada({
      idAnimal: animal.id,
      idMedicamento: medicamento.id,
      idVeterinario: usuario.id,
      fechaHora: this.clock.now(),
      dosis,
      lote: medicamento.lote,
    });

    this.repositorioClinica.descontarStock(idMedicamento, unidadesConsumidas);
    this.repositorioClinica.registrarAdministracion(administracion);

    return administracion;
  }
}

module.exports = { GestorAtencion };
