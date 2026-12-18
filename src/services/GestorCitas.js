const { BusinessRuleError } = require('../domain/BusinessRuleError');
const {
  Cita, TipoCita, OrigenCita, formatear,
} = require('../domain/Cita');
const { PERFILES } = require('../domain/Usuario');
const { ERRORES } = require('../errors');
const { ResultadoGuardar } = require('../repositories/RepositorioCitas');

/** Especialidad que necesita un veterinario para atender animales exóticos (RN-13). */
const ESPECIALIDAD_EXOTICOS = 'EXOTICOS';

/** Horario de la clínica, que no fijan ni el SRS ni el SDD (decisión de la especificación de HU-01). */
const HORARIO_CLINICA = Object.freeze({ apertura: '09:00', cierre: '20:00' });

/** Cada cuántos minutos se prueba una franja al buscar el siguiente hueco. */
const PASO_MINUTOS = 5;

const MS_POR_MINUTO = 60 * 1000;

// Lanza el error del SDD 2.4 con su código HTTP y el texto del criterio, y, si lo hay,
// un detalle a continuación (el siguiente hueco).
function rechazar(error, detalle) {
  const motivo = detalle ? `${error.reason}. ${detalle}` : error.reason;
  throw new BusinessRuleError(error.status, motivo);
}

/**
 * Gestor de citas (SDD 2.4, GestorCitas). Coordina el animal, los veterinarios y el
 * repositorio de citas; las reglas están en Cita (duración y solape) y en
 * RepositorioCitas (choques al guardar).
 */
class GestorCitas {
  /**
   * @param {object} dependencias
   * @param {RepositorioAnimales} dependencias.animales Repositorio de animales (buscarPorId).
   * @param {Array<Usuario>} dependencias.usuarios Usuarios de la clínica; se usan los veterinarios.
   * @param {RepositorioCitas} dependencias.citas Repositorio de citas.
   * @param {{apertura: string, cierre: string}} [dependencias.horario] Horario de la clínica, '09:00' a '20:00'.
   */
  constructor({
    animales, usuarios, citas, horario = HORARIO_CLINICA,
  }) {
    this.animales = animales;
    this.usuarios = usuarios;
    this.citas = citas;
    this.horario = horario;
  }

  /**
   * Busca el animal en RepositorioAnimales. Si no existe, el repositorio lanza un error
   * con el código ANIMAL_NO_EXISTE, que aquí se convierte en el rechazo 404 del SDD 2.4.
   *
   * @param {string} idAnimal Animal que se cita.
   * @returns {Animal} El animal.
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
   * Veterinarios que pueden atender al animal: todos, o solo los de exóticos si lo es (RN-13).
   *
   * @param {object} animal Animal que se cita.
   * @returns {Array<Usuario>} Los veterinarios aptos.
   */
  veterinariosAptos(animal) {
    return this.usuarios.filter((usuario) => usuario.tienePerfil(PERFILES.VETERINARIO)
      && (!animal.esExotico() || usuario.puedeAtender(ESPECIALIDAD_EXOTICOS)));
  }

  /**
   * Busca, desde la franja pedida, la primera franja del mismo día en la que hay un
   * veterinario apto libre y, si es una cirugía, también el quirófano (HU-01 CA2). Se prueba
   * cada PASO_MINUTOS minutos, sin salir del horario de la clínica.
   *
   * @param {Cita} cita Cita que se ha rechazado.
   * @param {Array<string>} idsAptos Veterinarios que pueden atender al animal.
   * @returns {string} «Siguiente hueco: …» o, si no hay ninguno ese día, que no queda hueco.
   */
  siguienteHueco(cita, idsAptos) {
    const dia = cita.inicio.slice(0, 10);
    const apertura = new Date(`${dia}T${this.horario.apertura}:00`).getTime();
    const cierre = new Date(`${dia}T${this.horario.cierre}:00`).getTime();
    const duracion = (new Date(cita.fin) - new Date(cita.inicio)) / MS_POR_MINUTO;
    let inicio = Math.max(new Date(cita.inicio).getTime() + PASO_MINUTOS * MS_POR_MINUTO, apertura);

    for (; inicio < cierre; inicio += PASO_MINUTOS * MS_POR_MINUTO) {
      const candidata = new Cita({
        idAnimal: cita.idAnimal, tipo: cita.tipo, origen: cita.origen, inicio: formatear(new Date(inicio)), duracion,
      });
      const cabe = new Date(candidata.fin).getTime() <= cierre;
      const hayVeterinario = this.citas.veterinarioLibre(idsAptos, candidata) !== null;
      const hayQuirofano = !candidata.usaQuirofano() || this.citas.quirofanoLibre(candidata);
      if (cabe && hayVeterinario && hayQuirofano) {
        return `Siguiente hueco: ${candidata.inicio.slice(0, 16)}`;
      }
    }
    return 'No queda ningún hueco libre ese día';
  }

  /**
   * Registra una cita en un hueco libre del veterinario adecuado (SDD 2.4, registrarCita;
   * secuencia 1).
   *
   * @param {object} peticion
   * @param {string} peticion.idAnimal Animal que se cita.
   * @param {string} peticion.tipo CONSULTA, VACUNACION o CIRUGIA.
   * @param {string} peticion.inicio Inicio, por ejemplo '2026-11-20T10:00:00'.
   * @param {number} [peticion.duracion] Minutos; solo en una cirugía.
   * @param {string} peticion.origen TELEFONO, WEB o MOSTRADOR.
   * @returns {Cita} La cita guardada, con su veterinario y su franja.
   * @throws {BusinessRuleError} TIPO_NO_VALIDO, ORIGEN_NO_VALIDO o INICIO_NO_VALIDO (400),
   *   ANIMAL_NO_EXISTE (404), FICHA_CERRADA (409),
   *   DURACION_REQUERIDA (400), SIN_ESPECIALISTA (400), SIN_HUECO (409),
   *   QUIROFANO_OCUPADO (409) u OCUPADA (409), en ese orden. Si rechaza, no guarda nada.
   */
  registrarCita({ idAnimal, tipo, inicio, duracion, origen }) {
    if (!Object.values(TipoCita).includes(tipo)) {
      rechazar(ERRORES.TIPO_NO_VALIDO);
    }
    if (!Object.values(OrigenCita).includes(origen)) {
      rechazar(ERRORES.ORIGEN_NO_VALIDO);
    }
    if (typeof inicio !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(inicio)
      || Number.isNaN(new Date(inicio).getTime())) {
      rechazar(ERRORES.INICIO_NO_VALIDO);
    }

    const animal = this.buscarAnimal(idAnimal);
    if (!animal.estaAbierta()) {
      rechazar(ERRORES.FICHA_CERRADA);
    }
    if (tipo === TipoCita.CIRUGIA && Cita.duracionPara(tipo, duracion) === null) {
      rechazar(ERRORES.DURACION_REQUERIDA);
    }

    const aptos = this.veterinariosAptos(animal);
    if (aptos.length === 0) {
      rechazar(ERRORES.SIN_ESPECIALISTA);
    }

    const idsAptos = aptos.map((vet) => vet.id);
    const cita = new Cita({ idAnimal, tipo, inicio, duracion, origen });
    cita.idVeterinario = this.citas.veterinarioLibre(idsAptos, cita);
    if (!cita.idVeterinario) {
      rechazar(ERRORES.SIN_HUECO, this.siguienteHueco(cita, idsAptos));
    }

    const { resultado, cita: guardada } = this.citas.guardar(cita);
    if (resultado === ResultadoGuardar.QUIROFANO_OCUPADO) {
      rechazar(ERRORES.QUIROFANO_OCUPADO, this.siguienteHueco(cita, idsAptos));
    }
    if (resultado === ResultadoGuardar.OCUPADA) {
      rechazar(ERRORES.OCUPADA);
    }
    return guardada;
  }
}

module.exports = { GestorCitas, ESPECIALIDAD_EXOTICOS, HORARIO_CLINICA };
