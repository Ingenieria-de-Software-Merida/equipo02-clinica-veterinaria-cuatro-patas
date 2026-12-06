const { Cita, TipoCita, EstadoCita } = require('../../src/domain/Cita');

// Pruebas unitarias de la HU-01 · Registrar cita en un hueco libre del veterinario adecuado (CU-01).
// Cada prueba prepara sus propios datos: ninguna depende de otra ni de data/preloaded.json.

// Una cita válida: la consulta del CA1. Cada prueba cambia solo lo que necesita.
function datosCita(cambios = {}) {
  return {
    idAnimal: 'luna',
    idVeterinario: 'vet-1',
    tipo: TipoCita.CONSULTA,
    origen: 'MOSTRADOR',
    inicio: '2026-11-20T10:00:00',
    ...cambios,
  };
}

// 1. Una clase del dominio: Cita, con su duración según el tipo (RN-12).
describe('HU-01 · Cita (dominio)', () => {
  test('HU-01 CA1 · una consulta a las 10:00 ocupa de 10:00 a 10:20', () => {
    const cita = new Cita(datosCita());

    expect(cita.fin).toBe('2026-11-20T10:20:00');
  });

  test('HU-01 CA1 · la cita nace programada', () => {
    const cita = new Cita(datosCita());

    expect(cita.estado).toBe(EstadoCita.PROGRAMADA);
  });

  test.each([
    [TipoCita.CONSULTA, undefined, 20],
    [TipoCita.VACUNACION, undefined, 15],
    [TipoCita.CIRUGIA, 90, 90],
  ])('HU-01 RN-12 · una cita de tipo %s (duración indicada: %s) dura %i minutos', (tipo, duracion, minutos) => {
    expect(Cita.duracionPara(tipo, duracion)).toBe(minutos);
  });

  test.each([
    [undefined],
    [0],
    [-30],
  ])('HU-01 RN-12 · una cirugía sin duración válida (%s) no tiene duración', (duracion) => {
    expect(Cita.duracionPara(TipoCita.CIRUGIA, duracion)).toBeNull();
  });

  test('HU-01 RN-12 · una vacunación a las 10:00 ocupa de 10:00 a 10:15', () => {
    const cita = new Cita(datosCita({ tipo: TipoCita.VACUNACION }));

    expect(cita.fin).toBe('2026-11-20T10:15:00');
  });
});
