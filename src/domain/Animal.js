
const { ESPECIES_EXOTICAS } = require('./EspecieExotica');
const ESTADOS_FICHA = {
  ABIERTA: 'ABIERTA',
  CERRADA: 'CERRADA',
};

class Animal {
  constructor({
    id,
    nombre,
    especie,
    raza,
    fechaNacimiento,
    sexo,
    peso,
    chip = null,
    estadoFicha = ESTADOS_FICHA.ABIERTA,
    fechaCierre = null,
    propietarioResponsable,
    custodiaCompartida = null,
    historial = [],
  }) {
    if (!id || !nombre || !especie || !raza ||
        !fechaNacimiento || !sexo || peso == null) {
      throw new Error('Faltan datos obligatorios del animal');
    }

    if (!propietarioResponsable) {
      throw new Error('El animal debe tener un propietario responsable');
    }

    if (!Object.values(ESTADOS_FICHA).includes(estadoFicha)) {
      throw new Error('Estado de ficha no válido');
    }

    if (!Array.isArray(historial)) {
      throw new Error('El historial debe ser una lista');
    }

    this.id = id;
    this.nombre = nombre;
    this.especie = especie;
    this.raza = raza;
    this.fechaNacimiento = new Date(fechaNacimiento);
    this.sexo = sexo;
    this.peso = peso;
    this.chip = chip;
    this.estadoFicha = estadoFicha;
    this.fechaCierre = fechaCierre ? new Date(fechaCierre) : null;
    this.propietarioResponsable = propietarioResponsable;
    this.custodiaCompartida = custodiaCompartida;
    this.historial = [...historial];
  }

  estaAbierta() {
    return this.estadoFicha === ESTADOS_FICHA.ABIERTA;
  }

  esExotico() {
    return Object.values(ESPECIES_EXOTICAS)
      .includes(this.especie.toUpperCase());
  }

  cerrarFicha(fecha) {
    if (!this.estaAbierta()) {
      throw new Error('La ficha ya está cerrada');
    }

    if (!fecha) {
      throw new Error('Debe indicarse la fecha de cierre');
    }

    this.estadoFicha = ESTADOS_FICHA.CERRADA;
    this.fechaCierre = new Date(fecha);
  }

  cambiarPropietario(nuevo) {
    if (!nuevo) {
      throw new Error('Debe indicarse el nuevo propietario');
    }

    if (!this.estaAbierta()) {
      throw new Error('No se puede cambiar el propietario de una ficha cerrada');
    }

    this.propietarioResponsable = nuevo;
  }

  anadirEntrada(entrada) {
    if (!this.estaAbierta()) {
      throw new Error('No se pueden añadir entradas a una ficha cerrada');
    }

    this.historial.push(entrada);
  }

  tratamientoEnCurso() {
    return this.historial.filter(entrada =>
      entrada.tipo === 'TRATAMIENTO' &&
      entrada.estado === 'EN_CURSO'
    );
  }
}

module.exports = { Animal, ESTADOS_FICHA };
