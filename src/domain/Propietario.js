
const CANALES_AVISO = {
  CORREO: 'CORREO',
  MENSAJE: 'MENSAJE',
  LLAMADA: 'LLAMADA',
};

class Propietario {
  constructor({
    id,
    nombre,
    telefono,
    correo = null,
    canalAviso,
    planSaludAlDia = false,
  }) {
    if (!id || !nombre || !telefono) {
      throw new Error('Faltan datos obligatorios del propietario');
    }

    if (!Object.values(CANALES_AVISO).includes(canalAviso)) {
      throw new Error('El canal de aviso no es válido');
    }

    this.id = id;
    this.nombre = nombre;
    this.telefono = telefono;
    this.correo = correo;
    this.canalAviso = canalAviso;
    this.planSaludAlDia = planSaludAlDia;
  }

  elegirCanal(canal) {
    if (canal === 'CORREO' && !this.correo) {
      throw new Error('No se puede elegir CORREO sin una dirección de correo');
    }

    this.canalAviso = canal;
  }

    this.canalAviso = canal;
  }

  tienePlanAlDia() {
    return this.planSaludAlDia;
  }

  marcarReciboDevuelto() {
    this.planSaludAlDia = false;
  }

  marcarPlanAlDia() {
    this.planSaludAlDia = true;
  }
}

module.exports = { Propietario, CANALES_AVISO };
