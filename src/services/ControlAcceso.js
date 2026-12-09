
const { PERFILES } = require('../domain/Usuario');

const PERMISOS = Object.freeze({
  'POST /citas': [PERFILES.AUXILIAR],
  'POST /administraciones': [PERFILES.VETERINARIO],
  'POST /hospitalizaciones': [PERFILES.VETERINARIO],
  'POST /facturas': [PERFILES.AUXILIAR],
});

class ControlAcceso {
  constructor(usuarios = []) {
    this.usuarios = usuarios;
  }

  buscarUsuario(id) {
    return this.usuarios.find((usuario) => usuario.id === id);
  }

  comprobarPermiso(usuario, operacion) {
    if (!usuario) {
      return false;
    }

    const perfilesPermitidos = PERMISOS[operacion];

    if (!perfilesPermitidos) {
      return false;
    }

    return perfilesPermitidos.includes(usuario.perfil);
  }
}

module.exports = { ControlAcceso, PERMISOS };
