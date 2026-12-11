
const { Usuario, PERFILES } = require('../../src/domain/Usuario');
const { ControlAcceso } = require('../../src/services/ControlAcceso');

describe('ControlAcceso', () => {
  let controlAcceso;
  let auxiliar;
  let veterinario;

  beforeEach(() => {
    auxiliar = new Usuario({
      id: 'aux-1',
      nombre: 'aux-1',
      login: 'aux-1',
      hashClave: 'hash',
      perfil: PERFILES.AUXILIAR,
    });

    veterinario = new Usuario({
      id: 'vet-1',
      nombre: 'vet-1',
      login: 'vet-1',
      hashClave: 'hash',
      perfil: PERFILES.VETERINARIO,
    });

    controlAcceso = new ControlAcceso([auxiliar, veterinario]);
  });

  test('encuentra un usuario por su id', () => {
    expect(controlAcceso.obtenerUsuario('aux-1')).toBe(auxiliar);
  });

  test('devuelve undefined si el usuario no existe', () => {
    expect(controlAcceso.obtenerUsuario('desconocido')).toBeUndefined();
  });

  test('permite al auxiliar crear citas', () => {
    expect(
      controlAcceso.comprobarPermiso(auxiliar, 'POST /citas')
    ).toBe(true);
  });

  test('no permite al auxiliar registrar administraciones', () => {
    expect(
      controlAcceso.comprobarPermiso(auxiliar, 'POST /administraciones')
    ).toBe(false);
  });

  test('permite al veterinario registrar administraciones', () => {
    expect(
      controlAcceso.comprobarPermiso(veterinario, 'POST /administraciones')
    ).toBe(true);
  });

  test('no permite operaciones desconocidas', () => {
    expect(
      controlAcceso.comprobarPermiso(veterinario, 'POST /desconocida')
    ).toBe(false);
  });
});
