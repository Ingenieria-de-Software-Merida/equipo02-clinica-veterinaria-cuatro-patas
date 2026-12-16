
const { EntradaHistorial, TIPOS_ENTRADA } = require('../../src/domain/EntradaHistorial');

describe('EntradaHistorial', () => {
  const crearEntrada = (datos = {}) => new EntradaHistorial({
    id: 'E1',
    idAnimal: 'A1',
    idVeterinario: 'V1',
    tipo: TIPOS_ENTRADA.CONSULTA,
    fecha: '2026-12-15',
    descripcion: 'Revisión general',
    importe: 40,
    ...datos,
  });

  describe('Constructor', () => {
    test('crea una entrada de historial correctamente', () => {
      const entrada = crearEntrada();

      expect(entrada.id).toBe('E1');
      expect(entrada.idAnimal).toBe('A1');
      expect(entrada.idVeterinario).toBe('V1');
      expect(entrada.tipo).toBe('CONSULTA');
      expect(entrada.fecha).toEqual(new Date('2026-12-15'));
      expect(entrada.descripcion).toBe('Revisión general');
      expect(entrada.importe).toBe(40);
      expect(entrada.numeroFactura).toBeNull();
    });

    test('rechaza datos obligatorios ausentes', () => {
      expect(() => crearEntrada({ id: null })).toThrow();
      expect(() => crearEntrada({ idAnimal: null })).toThrow();
      expect(() => crearEntrada({ idVeterinario: null })).toThrow();
      expect(() => crearEntrada({ tipo: null })).toThrow();
      expect(() => crearEntrada({ fecha: null })).toThrow();
      expect(() => crearEntrada({ descripcion: null })).toThrow();
    });

    test('rechaza un tipo de entrada no válido', () => {
      expect(() => crearEntrada({ tipo: 'URGENCIA' })).toThrow(
        'El tipo de entrada no es válido'
      );
    });

    test('rechaza una fecha no válida', () => {
      expect(() => crearEntrada({ fecha: 'fecha-invalida' })).toThrow(
        'La fecha no es válida'
      );
    });

    test('rechaza una dosis cero o negativa', () => {
      expect(() => crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: 0,
      })).toThrow();

      expect(() => crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: -2,
      })).toThrow();
    });

    test('rechaza un estado enCurso que no sea booleano', () => {
      expect(() => crearEntrada({ enCurso: 'sí' })).toThrow();
    });

    test('rechaza un importe negativo', () => {
      expect(() => crearEntrada({ importe: -10 })).toThrow();
    });

    test('permite crear una entrada de tratamiento con medicamento y dosis', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: 2,
        pauta: 'Cada 8 horas',
        enCurso: true,
      });

      expect(entrada.idMedicamento).toBe('M1');
      expect(entrada.dosis).toBe(2);
      expect(entrada.pauta).toBe('Cada 8 horas');
      expect(entrada.enCurso).toBe(true);
    });

    test('rechaza un tratamiento sin idMedicamento', () => {
      expect(() => crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        dosis: 2,
      })).toThrow();
    });

    test('rechaza datos de tratamiento en una consulta', () => {
      expect(() => crearEntrada({
        tipo: TIPOS_ENTRADA.CONSULTA,
        idMedicamento: 'M1',
      })).toThrow();
    });

    test('permite indicar el número de factura', () => {
      const entrada = crearEntrada({ numeroFactura: 'F-001' });

      expect(entrada.numeroFactura).toBe('F-001');
    });

    test('permite crear una entrada de vacuna', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.VACUNA,
      });

      expect(entrada.tipo).toBe('VACUNA');
      expect(entrada.idMedicamento).toBeNull();
      expect(entrada.dosis).toBeNull();
      expect(entrada.pauta).toBeNull();
    });

    test('permite crear una entrada de cirugía', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.CIRUGIA,
      });

      expect(entrada.tipo).toBe('CIRUGIA');
    });
  });

  describe('estaEnCurso', () => {
    test('devuelve true si el tratamiento está en curso', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: 2,
        enCurso: true,
      });

      expect(entrada.estaEnCurso()).toBe(true);
    });

    test('devuelve false si el tratamiento no está en curso', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: 2,
        enCurso: false,
      });

      expect(entrada.estaEnCurso()).toBe(false);
    });
  });

  describe('finalizarTratamiento', () => {
    test('finaliza un tratamiento en curso', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: 2,
        enCurso: true,
      });

      entrada.finalizarTratamiento();

      expect(entrada.estaEnCurso()).toBe(false);
    });

    test('no permite finalizar un tratamiento que ya está finalizado', () => {
      const entrada = crearEntrada({
        tipo: TIPOS_ENTRADA.TRATAMIENTO,
        idMedicamento: 'M1',
        dosis: 2,
        enCurso: false,
      });

      expect(() => entrada.finalizarTratamiento()).toThrow(
        'El tratamiento ya está finalizado'
      );
    });
  });
});
