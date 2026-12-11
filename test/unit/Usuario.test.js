
const { Usuario, PERFILES } = require('../../src/domain/Usuario');

describe('Usuario', () => {
  test('crea un usuario veterinario', () => {
    const usuario = new Usuario({
      id: 'vet-1',
      nombre: 'vet-1',
      login: 'vet-1',
      hashClave: 'hash',
      perfil: PERFILES.VETERINARIO,
      especialidades: ['exóticos'],
    });

    expect(usuario.id).toBe('vet-1');
    expect(usuario.perfil).toBe('VETERINARIO');
    expect(usuario.especialidades).toEqual(['exóticos']);
  });

  test('rechaza un perfil no válido', () => {
    expect(() => new Usuario({
      id: 'user-1',
      nombre: 'user-1',
      login: 'user-1',
      hashClave: 'hash',
      perfil: 'OTRO',
    })).toThrow('El perfil del usuario no es válido');
  });

  test('comprueba el perfil', () => {
    const usuario = new Usuario({
      id: 'aux-1',
      nombre: 'aux-1',
      login: 'aux-1',
      hashClave: 'hash',
      perfil: PERFILES.AUXILIAR,
    });

    expect(usuario.tienePerfil(PERFILES.AUXILIAR)).toBe(true);
    expect(usuario.tienePerfil(PERFILES.VETERINARIO)).toBe(false);
  });

  test('comprueba las especialidades', () => {
    const usuario = new Usuario({
      id: 'vet-2',
      nombre: 'vet-2',
      login: 'vet-2',
      hashClave: 'hash',
      perfil: PERFILES.VETERINARIO,
      especialidades: ['exóticos'],
    });

    expect(usuario.puedeAtender('exóticos')).toBe(true);
    expect(usuario.puedeAtender('felinos')).toBe(false);
  });
});
