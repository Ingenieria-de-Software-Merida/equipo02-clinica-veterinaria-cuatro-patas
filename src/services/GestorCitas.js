const { BusinessRuleError } = require('../domain/BusinessRuleError');
const { Cita, TipoCita } = require('../domain/Cita');
const { PERFILES } = require('../domain/Usuario');
const { ERRORES } = require('../errors');
const { ResultadoGuardar } = require('../repositories/RepositorioCitas');

/** Especialidad que necesita un veterinario para atender animales exóticos (RN-13). */
const ESPECIALIDAD_EXOTICOS = 'EXOTICOS';

// Lanza el error del SDD 2.4 con su código HTTP y el texto del criterio.
function rechazar(error) {
  throw new BusinessRuleError(error.status, error.reason);
}

/**
 * Gestor de citas (SDD 2.4, GestorCitas). Coordina el animal, los veterinarios y el
 * repositorio de citas; las reglas están en Cita (duración y solape) y en
 * RepositorioCitas (choques al guardar).
 */
class GestorCitas {
  /**
   * @param {object} dependencias
   * @param {InMemoryRepository} dependencias.animales Animales; cada uno con estaAbierta() y esExotico().
   * @param {Array<Usuario>} dependencias.usuarios Usuarios de la clínica; se usan los veterinarios.
   * @param {RepositorioCitas} dependencias.citas Repositorio de citas.
   */
  constructor({ animales, usuarios, citas }) {
    this.animales = animales;
    this.usuarios = usuarios;
    this.citas = citas;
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
   * @throws {BusinessRuleError} ANIMAL_NO_EXISTE (404), FICHA_CERRADA (409),
   *   DURACION_REQUERIDA (400), SIN_ESPECIALISTA (400), SIN_HUECO (409),
   *   QUIROFANO_OCUPADO (409) u OCUPADA (409), en ese orden. Si rechaza, no guarda nada.
   */
  registrarCita({ idAnimal, tipo, inicio, duracion, origen }) {
    const animal = this.animales.findById(idAnimal);
    if (!animal) {
      rechazar(ERRORES.ANIMAL_NO_EXISTE);
    }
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

    const cita = new Cita({ idAnimal, tipo, inicio, duracion, origen });
    cita.idVeterinario = this.citas.veterinarioLibre(aptos.map((vet) => vet.id), cita);
    if (!cita.idVeterinario) {
      rechazar(ERRORES.SIN_HUECO);
    }

    const { resultado, cita: guardada } = this.citas.guardar(cita);
    if (resultado === ResultadoGuardar.QUIROFANO_OCUPADO) {
      rechazar(ERRORES.QUIROFANO_OCUPADO);
    }
    if (resultado === ResultadoGuardar.OCUPADA) {
      rechazar(ERRORES.OCUPADA);
    }
    return guardada;
  }
}

module.exports = { GestorCitas, ESPECIALIDAD_EXOTICOS };
