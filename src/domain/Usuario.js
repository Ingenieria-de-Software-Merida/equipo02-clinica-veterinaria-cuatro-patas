
const PERFILES = {
  VETERINARIO: 'VETERINARIO',
  AUXILIAR: 'AUXILIAR',
  GERENTE: 'GERENTE',
};

class Usuario {
  constructor({
    id,
    nombre,
    login,
    hashClave,
    perfil,
    especialidades = [],
    esJefe = false,
  }) {
    if (!id) {
      throw new Error('El usuario debe tener un id');
    }

    if (!nombre) {
      throw new Error('El usuario debe tener un nombre');
    }

    if (!login) {
      throw new Error('El usuario debe tener un login');
    }

    if (!hashClave) {
      throw new Error('El usuario debe tener un hash de clave');
    }

    if (!Object.values(PERFILES).includes(perfil)) {
      throw new Error('El perfil del usuario no es válido');
    }

    if (!Array.isArray(especialidades)) {
      throw new Error('Las especialidades deben ser una lista');
    }

    if (typeof esJefe !== 'boolean') {
      throw new Error('esJefe debe ser booleano');
    }

    this.id = id;
    this.nombre = nombre;
    this.login = login;
    this.hashClave = hashClave;
    this.perfil = perfil;
    this.especialidades = [...especialidades];
    this.esJefe = esJefe;
  }

  tienePerfil(perfil) {
    return this.perfil === perfil;
  }

  puedeAtender(especialidad) {
    return this.especialidades.includes(especialidad);
  }
}

module.exports = { Usuario, PERFILES };
