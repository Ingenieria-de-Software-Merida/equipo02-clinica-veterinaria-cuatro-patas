
class VacunaPrevista {
  constructor({ id, vacuna, fechaPrevista }) {
    if (!id || !vacuna || !fechaPrevista) {
      throw new Error('Faltan datos de la vacuna prevista');
    }

    this.id = id;
    this.vacuna = vacuna;
    this.fechaPrevista = new Date(fechaPrevista);
  }
}

module.exports = { VacunaPrevista };
