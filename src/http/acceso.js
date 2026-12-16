
const { ERRORES } = require('./errores');

function crearMiddlewareAcceso(controlAcceso, operacion) {
  return (req, res, next) => {
    const idUsuario = req.get('x-usuario');

    if (!idUsuario) {
      const error = ERRORES.SIN_IDENTIDAD;
      return res.status(error.status).json({
        error: error.code,
        reason: error.reason,
      });
    }

    const usuario = controlAcceso.obtenerUsuario(idUsuario);

    if (!usuario) {
      const error = ERRORES.SIN_IDENTIDAD;
      return res.status(error.status).json({
        error: error.code,
        reason: error.reason,
      });
    }

    if (!controlAcceso.comprobarPermiso(usuario, operacion)) {
      const error = ERRORES.SIN_PERMISO;
      return res.status(error.status).json({
        error: error.code,
        reason: error.reason,
      });
    }

    req.usuario = usuario;
    next();
  };
}

module.exports = { crearMiddlewareAcceso };
