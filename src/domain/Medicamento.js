/**
 * Medicamento de un lote concreto.
 * Cada instancia representa un lote del botiquín.
 */
class Medicamento {
  constructor({
    id,
    nombre,
    usoControlado,
    lote,
    caducidad,
    stock,
    stockMinimo,
  }) {
    this.id = id;
    this.nombre = nombre;
    this.usoControlado = usoControlado;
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

  estaCaducada(fecha) {
    const fechaCaducidad = new Date(this.caducidad);
    const fechaComprobacion = new Date(fecha);

    if (Number.isNaN(fechaComprobacion.getTime())) {
      throw new Error('La fecha de comprobación no es válida');
    }

    // Comparamos días naturales, sin tener en cuenta las horas.
    const caducidad = new Date(
      fechaCaducidad.getFullYear(),
      fechaCaducidad.getMonth(),
      fechaCaducidad.getDate()
    );

    const comprobacion = new Date(
      fechaComprobacion.getFullYear(),
      fechaComprobacion.getMonth(),
      fechaComprobacion.getDate()
    );

    return caducidad.getTime() <= comprobacion.getTime();
  }

  descontar(cantidad) {
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad debe ser un entero mayor que cero');
    }

    if (cantidad > this.stock) {
      throw new Error('No hay stock suficiente');
    }

    this.stock -= cantidad;
  }

  estaBajoMinimo() {
    return this.stock < this.stockMinimo;
  }

  fijarMinimo(cantidad) {
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      throw new Error('El stock mínimo debe ser un entero mayor o igual que cero');
    }

    this.stockMinimo = cantidad;
  }
}

module.exports = { Medicamento };
