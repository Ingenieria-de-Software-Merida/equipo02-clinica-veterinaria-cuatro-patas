
const { Propietario } = require('../../src/domain/Propietario');

describe('Propietario', () => {
  const crearPropietario = (datos = {}) => new Propietario({
    id: 'P1',
    nombre: 'Ana López',
    telefono: '999123456',
    correo: 'ana@email.com',
    canalAviso: 'CORREO',
    planSaludAlDia: true,
    ...datos,
  });

  test('crea un propietario con sus datos', () => {
    const propietario = crearPropietario();

    expect(propietario.id).toBe('P1');
    expect(propietario.nombre).toBe('Ana López');
    expect(propietario.telefono).toBe('999123456');
    expect(propietario.correo).toBe('ana@email.com');
  });

  test('permite elegir un canal de aviso', () => {
    const propietario = crearPropietario();

    propietario.elegirCanal('MENSAJE');

    expect(propietario.canalAviso).toBe('MENSAJE');
  });

  test('no permite elegir CORREO sin dirección de correo', () => {
    const propietario = crearPropietario({
      correo: null,
      canalAviso: 'MENSAJE',
    });

    expect(() => propietario.elegirCanal('CORREO')).toThrow();
  });

  test('indica si el plan de salud está al día', () => {
    const propietario = crearPropietario();

    expect(propietario.tienePlanAlDia()).toBe(true);
  });

  test('marca el plan de salud como al día', () => {
    const propietario = crearPropietario({
      planSaludAlDia: false,
    });

    propietario.marcarPlanAlDia();

    expect(propietario.tienePlanAlDia()).toBe(true);
  });

  test('pierde el plan de salud al devolver un recibo', () => {
    const propietario = crearPropietario();

    propietario.marcarReciboDevuelto();

    expect(propietario.tienePlanAlDia()).toBe(false);
  });
});
