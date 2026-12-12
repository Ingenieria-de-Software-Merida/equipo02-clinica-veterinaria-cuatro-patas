class AdministracionControlada {
  constructor({
    fechaHora,
    dosis,
    lote,
    animal,
    medicamento,
    veterinario,
  }) {
    if (!fechaHora || Number.isNaN(new Date(fechaHora).getTime())) {
      throw new Error('La fecha y hora no son válidas');
    }

    if (typeof dosis !== 'number' || !Number.isFinite(dosis) || dosis <= 0) {
      throw new Error('La dosis debe ser un número positivo');
    }

    if (typeof lote !== 'string' || !lote.trim()) {
      throw new Error('El lote debe ser una cadena de texto');
    }

    if (!animal || !medicamento || !veterinario) {
      throw new Error('Faltan datos de las relaciones');
    }

    this.fechaHora = new Date(fechaHora);
    this.dosis = dosis;
    this.lote = lote;
    this.animal = animal;
    this.medicamento = medicamento;
    this.veterinario = veterinario;
  }
}

module.exports = { AdministracionControlada };
