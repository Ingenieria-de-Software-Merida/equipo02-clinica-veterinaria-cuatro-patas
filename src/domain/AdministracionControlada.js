
class AdministracionControlada {
  constructor({
    id,
    idAnimal,
    idMedicamento,
    idVeterinario,
    fechaHora,
    dosis,
    lote,
    idCorrige = null,
  }) {
    if (!idAnimal || !idMedicamento || !idVeterinario) {
      throw new Error('Faltan los identificadores del animal, medicamento o veterinario');
    }

    if (!fechaHora || Number.isNaN(new Date(fechaHora).getTime())) {
      throw new Error('La fecha y hora de administración no son válidas');
    }

    if (
      typeof dosis !== 'number' ||
      !Number.isFinite(dosis) ||
      dosis <= 0
    ) {
      throw new Error('La dosis debe ser un número positivo');
    }

    if (typeof lote !== 'string' || !lote.trim()) {
      throw new Error('Debe indicarse el lote del medicamento');
    }

    this.id = id;
    this.idAnimal = idAnimal;
    this.idMedicamento = idMedicamento;
    this.idVeterinario = idVeterinario;
    this.fechaHora = new Date(fechaHora);
    this.dosis = dosis;
    this.lote = lote;
    this.idCorrige = idCorrige;
  }
}

module.exports = { AdministracionControlada };
