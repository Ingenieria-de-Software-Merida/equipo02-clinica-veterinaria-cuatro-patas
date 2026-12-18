const MS_POR_MINUTO = 60 * 1000;

/**
 * Tipos de cita (SDD 2.2, enumeración TipoCita).
 */
const TipoCita = Object.freeze({
  CONSULTA: 'CONSULTA',
  VACUNACION: 'VACUNACION',
  CIRUGIA: 'CIRUGIA',
});

/**
 * Canal por el que llega la cita (RN-09).
 */
const OrigenCita = Object.freeze({
  TELEFONO: 'TELEFONO',
  WEB: 'WEB',
  MOSTRADOR: 'MOSTRADOR',
});

/**
 * Estados de una cita (SDD 2.2). La HU-01 solo necesita el estado con el que nace;
 * cancelar (HU-21) y no presentado (HU-22) añadirán los demás.
 */
const EstadoCita = Object.freeze({
  PROGRAMADA: 'PROGRAMADA',
});

/**
 * Duración fija de cada tipo de cita, en minutos (RN-12). La cirugía no tiene una fija:
 * dura lo que indique el veterinario al citarla.
 */
const DURACION_MINUTOS = Object.freeze({
  [TipoCita.CONSULTA]: 20,
  [TipoCita.VACUNACION]: 15,
});

// Escribe una fecha como '2026-11-20T10:20:00', en hora local, igual que llegan en las peticiones.
function formatear(fecha) {
  const dos = (n) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`
    + `T${dos(fecha.getHours())}:${dos(fecha.getMinutes())}:${dos(fecha.getSeconds())}`;
}

/**
 * Cita de un animal con un veterinario (SDD 2.2, clase Cita). Ocupa la franja
 * [inicio, fin): el inicio forma parte de la cita y el fin no.
 */
class Cita {
  /**
   * @param {object} datos
   * @param {number} [datos.id] Identificador; lo pone el repositorio al guardarla.
   * @param {string} datos.idAnimal Animal citado.
   * @param {string} datos.idVeterinario Veterinario que lo atiende.
   * @param {string} datos.tipo Uno de TipoCita.
   * @param {string} datos.origen TELEFONO, WEB o MOSTRADOR (RN-09).
   * @param {string} datos.inicio Inicio, por ejemplo '2026-11-20T10:00:00'.
   * @param {number} [datos.duracion] Minutos; solo hace falta en una cirugía.
   * @param {string} [datos.estado] Estado; por defecto, programada.
   */
  constructor({
    id, idAnimal, idVeterinario, tipo, origen, inicio, duracion, estado = EstadoCita.PROGRAMADA,
  }) {
    this.id = id;
    this.idAnimal = idAnimal;
    this.idVeterinario = idVeterinario;
    this.tipo = tipo;
    this.origen = origen;
    this.inicio = inicio;
    this.fin = formatear(new Date(new Date(inicio).getTime() + Cita.duracionPara(tipo, duracion) * MS_POR_MINUTO));
    this.estado = estado;
  }

  /**
   * Duración de una cita según su tipo (RN-12).
   *
   * @param {string} tipo Uno de TipoCita.
   * @param {number} [duracionIndicada] Minutos que indica el veterinario; solo cuenta en una cirugía.
   * @returns {number|null} Los minutos, o null si es una cirugía sin una duración válida.
   */
  static duracionPara(tipo, duracionIndicada) {
    if (tipo === TipoCita.CIRUGIA) {
      return Number.isInteger(duracionIndicada) && duracionIndicada > 0 ? duracionIndicada : null;
    }
    return DURACION_MINUTOS[tipo];
  }

  /**
   * Comprobación en la que se apoyan RN-11 (el veterinario no tiene dos citas a la vez) y
   * RN-02 (el quirófano no tiene dos cirugías a la vez). Como el fin no forma parte de la
   * franja, una cita que acaba a las 10:20 y otra que empieza a las 10:20 no se solapan.
   *
   * @param {Cita} otra Otra cita.
   * @returns {boolean} true si las dos citas comparten algún instante.
   */
  solapaCon(otra) {
    return new Date(this.inicio) < new Date(otra.fin) && new Date(otra.inicio) < new Date(this.fin);
  }

  /**
   * @returns {boolean} true si la cita ocupa el quirófano: solo las cirugías (RN-02).
   */
  usaQuirofano() {
    return this.tipo === TipoCita.CIRUGIA;
  }
}

module.exports = {
  Cita, TipoCita, EstadoCita, OrigenCita, formatear,
};
