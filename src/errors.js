
const ERRORES = {
  SIN_IDENTIDAD: {
    code: 'SIN_IDENTIDAD',
    status: 401,
    reason: 'Falta la cabecera x-usuario',
  },

  SIN_PERMISO: {
    code: 'SIN_PERMISO',
    status: 403,
    reason: 'El perfil del usuario no tiene permiso para esta operación',
  },

  // HU-01 · Registrar cita
  SIN_ESPECIALISTA: {
    code: 'SIN_ESPECIALISTA',
    status: 400,
    reason: 'No hay ningún veterinario que pueda atender esta especie',
  },
};

module.exports = { ERRORES };
