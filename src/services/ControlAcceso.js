
const { PERFILES } = require('../domain/Usuario');

const PERMISOS = {
  'POST /citas': [PERFILES.AUXILIAR],
  'POST /administraciones': [PERFILES.VETERINARIO],
  'POST /hospitalizaciones': [PERFILES.VETERINARIO],
  'POST /facturas': [PERFILES.AUXILIAR],
};

class ControlAcceso {
  constructor(usuarios = []) {
    this.usuarios = usuarios;
  }

  obtenerUsuario(id) {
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

    return perfilesPermitidos.some((perfil) =>
      usuario.tienePerfil(perfil)
    );
  }
}

module.exports = { ControlAcceso, PERMISOS };
