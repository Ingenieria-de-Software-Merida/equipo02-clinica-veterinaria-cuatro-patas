const { InMemoryRepository } = require('./InMemoryRepository');
const { Cita, EstadoCita } = require('../domain/Cita');

/** Resultados de guardar (SDD 2.4: la cita creada, OCUPADA o QUIROFANO_OCUPADO). */
const ResultadoGuardar = Object.freeze({
  CREADA: 'CREADA',
  OCUPADA: 'OCUPADA',
  QUIROFANO_OCUPADO: 'QUIROFANO_OCUPADO',
});

/**
 * Citas en memoria (SDD 2.4, RepositorioCitas).
 * Las comprobaciones que dependen de otras citas, que el veterinario no tenga dos a la
 * vez (RN-11) y que el quirófano no tenga dos cirugías a la vez (RN-02), se hacen aquí,
 * junto con el registro, como decide el ADR-02: en el SDD es una transacción de la base
 * de datos; en memoria, comprobar y guardar ocurren seguidos sin que nada se intercale.
 */
class RepositorioCitas extends InMemoryRepository {
  /**
   * @param {Array<object>} citasIniciales Citas con las que arranca (datos precargados o
   *   datos preparados por una prueba). Se convierten en objetos Cita.
   */
  constructor(citasIniciales = []) {
    super(citasIniciales.map((datos) => (datos instanceof Cita ? datos : new Cita(datos))));
  }

  /**
   * @returns {Array<Cita>} Las citas que ocupan agenda: las programadas.
   */
  programadas() {
    return this.findAll((cita) => cita.estado === EstadoCita.PROGRAMADA);
  }

  /**
   * Guarda la cita solo si su veterinario está libre en esa franja y, si es una cirugía,
   * también el quirófano (SDD 2.4, guardar).
   *
   * @param {Cita} cita Cita nueva, sin id.
   * @returns {{resultado: string, cita?: Cita}} CREADA con la cita guardada, OCUPADA si el
   *   veterinario ya tiene una cita que se solapa o QUIROFANO_OCUPADO si es una cirugía y
   *   se solapa con otra. Si no es CREADA, no guarda nada.
   */
  guardar(cita) {
    const programadas = this.programadas();

    if (programadas.some((otra) => otra.idVeterinario === cita.idVeterinario && otra.solapaCon(cita))) {
      return { resultado: ResultadoGuardar.OCUPADA };
    }
    if (cita.usaQuirofano() && programadas.some((otra) => otra.usaQuirofano() && otra.solapaCon(cita))) {
      return { resultado: ResultadoGuardar.QUIROFANO_OCUPADO };
    }
    return { resultado: ResultadoGuardar.CREADA, cita: this.save(cita) };
  }

  /**
   * @param {Cita} cita Cita que se quiere dar.
   * @returns {boolean} true si ninguna cirugía programada ocupa el quirófano en su franja (RN-02).
   */
  quirofanoLibre(cita) {
    return !this.programadas().some((otra) => otra.usaQuirofano() && otra.solapaCon(cita));
  }

  /**
   * Busca, entre los veterinarios que pueden atender al animal, uno sin citas en la franja
   * de la cita (SDD 2.4, buscarVeterinarioLibre). Si hay varios, el de id menor, para que
   * el resultado sea siempre el mismo.
   *
   * @param {Array<string>} idsCandidatos Veterinarios que pueden atender la especie.
   * @param {Cita} cita Cita que se quiere dar.
   * @returns {string|null} El id del veterinario libre, o null si no hay ninguno.
   */
  veterinarioLibre(idsCandidatos, cita) {
    const programadas = this.programadas();
    const ordenados = [...idsCandidatos].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));

    return ordenados.find((id) => !programadas.some((otra) => otra.idVeterinario === id && otra.solapaCon(cita))) ?? null;
  }
}

module.exports = { RepositorioCitas, ResultadoGuardar };
