class RepositorioHospitalizaciones {
  constructor() {
    this.hospitalizaciones = [];
  }

  buscarBoxLibre() {
    for (let box = 1; box <= 8; box++) {
      const ocupado = this.hospitalizaciones.some((h) => h.numeroBox === box);
      if (!ocupado) {
        return box;
      }
    }
    return undefined;
  }

  guardar(hospitalizacion) {
    const ocupado = this.hospitalizaciones.some(
      (h) => h.numeroBox === hospitalizacion.numeroBox
    );
    if (ocupado) {
      return 'BOX_OCUPADO';
    }
    hospitalizacion.id = this.hospitalizaciones.length + 1;
    this.hospitalizaciones.push(hospitalizacion);
    return 'GUARDADA';
  }
}

module.exports = RepositorioHospitalizaciones;