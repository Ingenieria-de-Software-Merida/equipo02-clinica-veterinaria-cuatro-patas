
const TIPOS_ENTRADA = {
  CONSULTA: 'CONSULTA',
  TRATAMIENTO: 'TRATAMIENTO',
  VACUNA: 'VACUNA',
  CIRUGIA: 'CIRUGIA',
};

class EntradaHistorial {
  constructor({
    id,
    idAnimal,
    idVeterinario,
    tipo,
    fecha,
    descripcion,
    diagnostico = null,
    idMedicamento = null,
    dosis = null,
    pauta = null,
    enCurso = false,
    importe,
    numeroFactura = null,
  }) {
    if (!id || !idAnimal || !idVeterinario || !tipo || !fecha || !descripcion) {
      throw new Error('Faltan datos obligatorios de la entrada');
    }

    if (!Object.values(TIPOS_ENTRADA).includes(tipo)) {
      throw new Error('El tipo de entrada no es válido');
    }

    if (Number.isNaN(new Date(fecha).getTime())) {
      throw new Error('La fecha no es válida');
    }

    if (
      dosis !== null &&
      (typeof dosis !== 'number' || !Number.isFinite(dosis) || dosis <= 0)
    ) {
      throw new Error('La dosis debe ser un número positivo');
    }

    if (typeof enCurso !== 'boolean') {
      throw new Error('El estado enCurso debe ser booleano');
    }

    if (
      typeof importe !== 'number' ||
      !Number.isFinite(importe) ||
      importe < 0
    ) {
      throw new Error('El importe debe ser un número mayor o igual que cero');
    }

    // Los datos del tratamiento solo se utilizan en entradas de tipo TRATAMIENTO.
    if (tipo === TIPOS_ENTRADA.TRATAMIENTO && !idMedicamento) {
  throw new Error('Un tratamiento debe indicar el medicamento');
}
    if (tipo !== TIPOS_ENTRADA.TRATAMIENTO) {
      if (idMedicamento !== null || dosis !== null || pauta !== null) {
        throw new Error('Los datos del tratamiento deben ser nulos en este tipo de entrada');
      }
    }

    this.id = id;
    this.idAnimal = idAnimal;
    this.idVeterinario = idVeterinario;
    this.tipo = tipo;
    this.fecha = new Date(fecha);
    this.descripcion = descripcion;
    this.diagnostico = diagnostico;
    this.idMedicamento = idMedicamento;
    this.dosis = dosis;
    this.pauta = pauta;
    this.enCurso = enCurso;
    this.importe = importe;
    this.numeroFactura = numeroFactura;
  }

  estaEnCurso() {
    return this.enCurso;
  }

  finalizarTratamiento() {
    if (!this.enCurso) {
      throw new Error('El tratamiento ya está finalizado');
    }

    this.enCurso = false;
  }
}

module.exports = { EntradaHistorial, TIPOS_ENTRADA };
