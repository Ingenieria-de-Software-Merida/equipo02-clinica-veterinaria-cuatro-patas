/**
 * Medicamento de un lote concreto.
 * Cada instancia representa un lote del botiquín.
 */
class Medicamento {
  /**
   * @param {object} datos
   * @param {string} datos.id Identificador del medicamento.
   * @param {string} datos.nombre Nombre del medicamento.
   * @param {boolean} datos.isoControlado Indica si es de uso controlado.
   * @param {string} datos.lote Número o identificador del lote.
   * @param {Date|string} datos.caducidad Fecha de caducidad.
   * @param {number} datos.stock Unidades disponibles.
   * @param {number} datos.stockMinimo Stock mínimo establecido.
   */
  constructor({
    id,
    nombre,
    isoControlado,
    lote,
    caducidad,
    stock,
    stockMinimo,
  }) {
    this.id = id;
    this.nombre = nombre;
    this.isoControlado = isoControlado;
    this.lote = lote;
    this.caducidad = caducidad;
    this.stock = stock;
    this.stockMinimo = stockMinimo;

    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error('El stock debe ser un entero mayor o igual que cero');
    }

    if (!Number.isInteger(stockMinimo) || stockMinimo < 0) {
      throw new Error('El stock mínimo debe ser un entero mayor o igual que cero');
    }

    if (Number.isNaN(new Date(caducidad).getTime())) {
      throw new Error('La fecha de caducidad no es válida');
    }
  }

  /**
   * Comprueba si el medicamento está caducado.
   * Si caduca el mismo día de la fecha indicada, sigue siendo válido.
   *
   * @param {Date|string} fecha Fecha con la que se compara.
   * @returns {boolean}
   */
  estaCaducada(fecha) {
    const fechaCaducidad = new Date(this.caducidad);
    const fechaComprobacion = new Date(fecha);

    if (Number.isNaN(fechaComprobacion.getTime())) {
      throw new Error('La fecha de comprobación no es válida');
    }

    return fechaCaducidad.getTime() < fechaComprobacion.getTime();
  }

  /**
   * Descuenta unidades del stock disponible.
   *
   * @param {number} cantidad Unidades que se descuentan.
   */
  descontar(cantidad) {
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad debe ser un entero mayor que cero');
    }

    if (cantidad > this.stock) {
      throw new Error('No hay stock suficiente');
    }

    this.stock -= cantidad;
  }

  /**
   * Comprueba si el stock está por debajo del mínimo.
   *
   * @returns {boolean}
   */
  estaBajoMinimo() {
    return this.stock < this.stockMinimo;
  }

  /**
   * Establece un nuevo stock mínimo.
   *
   * @param {number} cantidad Nuevo stock mínimo.
   */
  fijarMinimo(cantidad) {
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      throw new Error('El stock mínimo debe ser un entero mayor o igual que cero');
    }

    this.stockMinimo = cantidad;
  }
}

module.exports = { Medicamento };
