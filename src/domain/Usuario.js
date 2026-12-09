
const PERFILES = Object.freeze({
  VETERINARIO: 'VETERINARIO',
  AUXILIAR: 'AUXILIAR',
  GERENTE: 'GERENTE',
});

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
    if (!id || !nombre || !login || !hashClave) {
      throw new Error('Faltan datos obligatorios del usuario');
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

  puedeAtender(especie) {
    return this.especialidades.includes(especie);
  }
}

module.exports = { Usuario, PERFILES };
