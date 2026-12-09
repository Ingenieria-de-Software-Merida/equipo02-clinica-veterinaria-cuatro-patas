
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
};

module.exports = { ERRORES };
