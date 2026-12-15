
const TIPOS_ENTRADA = {
  CONSULTA: 'CONSULTA',
  VACUNACION: 'VACUNACION',
  CIRUGIA: 'CIRUGIA',
  URGENCIA: 'URGENCIA',
};

class EntradaHistorial {
  constructor({
    id,
    tipo,
    fecha,
    descripcion,
    diagnostico = null,
    dosis = null,
    pauta = null,
    enCurso = false,
    importe,
  }) {
    if (!id || !tipo || !fecha || !descripcion) {
      throw new Error('Faltan datos obligatorios de la entrada');
    }

    if (!Object.values(TIPOS_ENTRADA).includes(tipo)) {
      throw new Error('El tipo de entrada no es válido');
    }

    if (Number.isNaN(new Date(fecha).getTime())) {
      throw new Error('La fecha no es válida');
    }

    if (dosis !== null &&
        (typeof dosis !== 'number' || !Number.isFinite(dosis) || dosis <= 0)) {
      throw new Error('La dosis debe ser un número positivo');
    }

    if (typeof enCurso !== 'boolean') {
      throw new Error('El estado enCurso debe ser booleano');
    }

    if (typeof importe !== 'number' || !Number.isFinite(importe) || importe < 0) {
      throw new Error('El importe debe ser un número mayor o igual que cero');
    }

    this.id = id;
    this.tipo = tipo;
    this.fecha = new Date(fecha);
    this.descripcion = descripcion;
    this.diagnostico = diagnostico;
    this.dosis = dosis;
    this.pauta = pauta;
    this.enCurso = enCurso;
    this.importe = importe;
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
