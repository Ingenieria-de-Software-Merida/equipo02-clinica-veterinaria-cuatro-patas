
const { GestorAtencion } = require('../../src/services/GestorAtencion');
const { AdministracionControlada } = require('../../src/domain/AdministracionControlada');
const { ControlAcceso } = require('../../src/services/ControlAcceso');
const { PERFILES } = require('../../src/domain/Usuario');

describe('HU-07 - GestorAtencion.registrarAdministracion', () => {
  let gestor;
  let animales;
  let repositorioClinica;
  let controlAcceso;
  let medicamento;
  let animal;

  const fechaActual = new Date('2026-11-12T10:00:00');

  beforeEach(() => {
    const veterinario = {
      id: 'V1',
      tienePerfil: (perfil) => perfil === PERFILES.VETERINARIO,
    };

    const auxiliar = {
      id: 'A1',
      tienePerfil: (perfil) => perfil === PERFILES.AUXILIAR,
    };

    controlAcceso = new ControlAcceso([veterinario, auxiliar]);

    // Animal de prueba con un tratamiento en curso de 2 ml.
    animal = {
      id: 'AN1',
      nombre: 'Luna',
      estaAbierta: () => true,
      tratamientoEnCurso: jest.fn(() => [
        {
          idMedicamento: 'M1',
          dosis: 2,
          tipo: 'TRATAMIENTO',
          estaEnCurso: () => true,
        },
      ]),
    };

    // El gestor utiliza buscarPorId, igual que el repositorio real.
    animales = {
      buscarPorId: jest.fn((id) => {
        if (id === 'AN1') {
          return animal;
        }

        const error = new Error('El animal no existe');
        error.code = 'ANIMAL_NO_EXISTE';
        throw error;
      }),
    };

    medicamento = {
      id: 'M1',
      nombre: 'Medicamento de prueba',
      lote: 'LOTE-001',
      caducidad: new Date('2026-12-31'),
      stock: 20,

      estaCaducada: jest.fn(
        (fecha) =>
          new Date('2026-12-31').getTime() < new Date(fecha).getTime()
      ),

      descontar: jest.fn((cantidad) => {
        if (cantidad > medicamento.stock) {
          throw new Error('No hay stock suficiente');
        }

        medicamento.stock -= cantidad;
      }),

      // El stock mínimo establecido para estas pruebas es 10.
      estaBajoMinimo: () => medicamento.stock < 10,
    };

    repositorioClinica = {
      buscarMedicamento: jest.fn((id) => (id === 'M1' ? medicamento : null)),

      registrarAdministracion: jest.fn((administracion) => administracion),

      descontarStock: jest.fn((id, cantidad) => {
        if (cantidad > medicamento.stock) {
          throw new Error('No hay stock suficiente');
        }

        medicamento.descontar(cantidad);
        return medicamento;
      }),
    };

    gestor = new GestorAtencion({
      animales,
      hospitalizaciones: {},
      clock: {
        now: () => new Date(fechaActual),
      },
      controlAcceso,
      repositorioClinica,
    });
  });

  // CA1: una dosis diferente necesita confirmación expresa.
  test('CA1: rechaza 5 ml si la dosis prescrita es 2 ml y no se confirma', () => {
    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 5,
        idUsuario: 'V1',
      })
    ).toThrow(
  'La dosis indicada (5 ml) no coincide con la prescrita (2 ml) para Luna: hay que confirmarla'
);

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
    expect(medicamento.stock).toBe(20);
  });

  // CA1: una dosis diferente se acepta si se confirma expresamente.
  test('CA1: acepta 5 ml si se confirma expresamente', () => {
    const administracion = gestor.registrarAdministracion({
      idAnimal: 'AN1',
      idMedicamento: 'M1',
      dosis: 5,
      idUsuario: 'V1',
      confirmar: true,
    });

    expect(administracion).toBeInstanceOf(AdministracionControlada);
    expect(administracion.dosis).toBe(5);
    expect(repositorioClinica.registrarAdministracion).toHaveBeenCalledTimes(1);
  });

  // CA1: reconoce el mismo medicamento por nombre aunque tenga otro ID.
  test('CA1: reconoce el mismo medicamento por nombre aunque tenga otro ID', () => {
    const medicamentoPrescrito = {
      id: 'M2',
      nombre: 'Medicamento de prueba',
    };

    repositorioClinica.buscarMedicamento.mockImplementation((id) => {
      if (id === 'M1') return medicamento;
      if (id === 'M2') return medicamentoPrescrito;
      return null;
    });

    animal.tratamientoEnCurso.mockReturnValue([
      {
        idMedicamento: 'M2',
        dosis: 2,
        tipo: 'TRATAMIENTO',
        estaEnCurso: () => true,
      },
    ]);

    const administracion = gestor.registrarAdministracion({
      idAnimal: 'AN1',
      idMedicamento: 'M1',
      dosis: 2,
      idUsuario: 'V1',
    });

    expect(administracion.dosis).toBe(2);
    expect(repositorioClinica.registrarAdministracion).toHaveBeenCalledTimes(1);
  });

  // CA1: la dosis prescrita se acepta sin confirmación.
  test('CA1: acepta 2 ml si la dosis prescrita es 2 ml', () => {
    const administracion = gestor.registrarAdministracion({
      idAnimal: 'AN1',
      idMedicamento: 'M1',
      dosis: 2,
      idUsuario: 'V1',
    });

    expect(administracion).toBeInstanceOf(AdministracionControlada);
    expect(administracion.dosis).toBe(2);
    expect(repositorioClinica.registrarAdministracion).toHaveBeenCalledTimes(1);
  });

  // CA1: si no existe tratamiento en curso para ese medicamento, se rechaza.
  test('CA1: rechaza con SIN_PRESCRIPCION si no hay tratamiento en curso', () => {
    animal.tratamientoEnCurso.mockReturnValue([]);

    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 2,
        idUsuario: 'V1',
      })
    ).toThrow();

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
    expect(medicamento.stock).toBe(20);
  });

  // CA2: una administración correcta descuenta el stock de 20 a 18.
  test('CA2: registra la administración y descuenta el stock', () => {
    const administracion = gestor.registrarAdministracion({
      idAnimal: 'AN1',
      idMedicamento: 'M1',
      dosis: 2,
      unidadesConsumidas: 2,
      idUsuario: 'V1',
    });

    expect(administracion).toBeInstanceOf(AdministracionControlada);
    expect(administracion.dosis).toBe(2);
    expect(administracion.lote).toBe('LOTE-001');

    expect(repositorioClinica.descontarStock).toHaveBeenCalledWith('M1', 2);
    expect(repositorioClinica.registrarAdministracion).toHaveBeenCalledTimes(1);

    expect(medicamento.stock).toBe(18);
  });

  // CA3: un lote caducado debe rechazarse sin registrar ni descontar stock.
  test('CA3: rechaza un lote caducado con LOTE_CADUCADO', () => {
    medicamento.caducidad = new Date('2026-10-31');

    medicamento.estaCaducada.mockImplementation(
      (fecha) =>
        medicamento.caducidad.getTime() < new Date(fecha).getTime()
    );

    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 2,
        idUsuario: 'V1',
      })
    ).toThrow(/LOTE_CADUCADO/);

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
    expect(medicamento.stock).toBe(20);
  });

  // Un auxiliar no puede registrar administraciones.
  test('rechaza la administración de un auxiliar con SIN_PERMISO', () => {
    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 2,
        idUsuario: 'A1',
      })
    ).toThrow();

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
    expect(medicamento.stock).toBe(20);
  });

  test('rechaza un usuario que no existe con SIN_PERMISO', () => {
    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 2,
        idUsuario: 'NO_EXISTE',
      })
    ).toThrow();
  });

  test('rechaza un animal que no existe', () => {
    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'NO_EXISTE',
        idMedicamento: 'M1',
        dosis: 2,
        idUsuario: 'V1',
      })
    ).toThrow();

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
  });

  test('rechaza una dosis no válida', () => {
    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 0,
        idUsuario: 'V1',
      })
    ).toThrow('La dosis debe ser un número positivo');

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
  });

  // Límites de stock: consumir 2 unidades con stock 2 o con stock 1.
  test.each([
    { stockInicial: 2, debeAceptar: true },
    { stockInicial: 1, debeAceptar: false },
  ])(
    'Límites de stock: stock inicial $stockInicial',
    ({ stockInicial, debeAceptar }) => {
      medicamento.stock = stockInicial;

      if (debeAceptar) {
        const administracion = gestor.registrarAdministracion({
          idAnimal: 'AN1',
          idMedicamento: 'M1',
          dosis: 2,
          unidadesConsumidas: 2,
          idUsuario: 'V1',
        });

        expect(administracion).toBeInstanceOf(AdministracionControlada);
        expect(medicamento.stock).toBe(0);
        expect(repositorioClinica.registrarAdministracion).toHaveBeenCalledTimes(1);
      } else {
        expect(() =>
          gestor.registrarAdministracion({
            idAnimal: 'AN1',
            idMedicamento: 'M1',
            dosis: 2,
            unidadesConsumidas: 2,
            idUsuario: 'V1',
          })
        ).toThrow('No hay stock suficiente');

        expect(medicamento.stock).toBe(1);
        expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
      }
    }
  );

  // Límites de caducidad: se acepta si caduca hoy y se rechaza si caducó ayer.
  test.each([
    { caducidad: '2026-11-12', debeAceptar: true },
    { caducidad: '2026-11-11', debeAceptar: false },
  ])(
    'Límites de caducidad: fecha $caducidad',
    ({ caducidad, debeAceptar }) => {
      medicamento.caducidad = new Date(`${caducidad}T00:00:00`);

      medicamento.estaCaducada.mockImplementation((fecha) => {
        const caducidadDia = new Date(medicamento.caducidad);
        const fechaDia = new Date(fecha);

        caducidadDia.setHours(0, 0, 0, 0);
        fechaDia.setHours(0, 0, 0, 0);

        return caducidadDia < fechaDia;
      });

      if (debeAceptar) {
        const administracion = gestor.registrarAdministracion({
          idAnimal: 'AN1',
          idMedicamento: 'M1',
          dosis: 2,
          idUsuario: 'V1',
        });

        expect(administracion).toBeInstanceOf(AdministracionControlada);
        expect(repositorioClinica.registrarAdministracion).toHaveBeenCalledTimes(1);
      } else {
        expect(() =>
          gestor.registrarAdministracion({
            idAnimal: 'AN1',
            idMedicamento: 'M1',
            dosis: 2,
            idUsuario: 'V1',
          })
        ).toThrow(/LOTE_CADUCADO/);

        expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
        expect(medicamento.stock).toBe(20);
      }
    }
  );

  // Límites del stock mínimo: mínimo 10, con 10 o 9 unidades restantes.
  test.each([
    { stockInicial: 12, stockRestante: 10, bajoMinimo: false },
    { stockInicial: 11, stockRestante: 9, bajoMinimo: true },
  ])(
    'Límites de stock mínimo: quedan $stockRestante unidades',
    ({ stockInicial, stockRestante, bajoMinimo }) => {
      medicamento.stock = stockInicial;

      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 2,
        unidadesConsumidas: 2,
        idUsuario: 'V1',
      });

      expect(medicamento.stock).toBe(stockRestante);
      expect(medicamento.estaBajoMinimo()).toBe(bajoMinimo);
    }
  );

  // Se rechaza si el medicamento no existe.
  test('rechaza un medicamento que no existe', () => {
    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'NO_EXISTE',
        dosis: 2,
        idUsuario: 'V1',
      })
    ).toThrow(/MEDICAMENTO_NO_EXISTE/);

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
  });

  // Se rechaza si la ficha del animal está cerrada.
  test('rechaza la administración si la ficha está cerrada', () => {
    animal.estaAbierta = () => false;

    expect(() =>
      gestor.registrarAdministracion({
        idAnimal: 'AN1',
        idMedicamento: 'M1',
        dosis: 2,
        idUsuario: 'V1',
      })
    ).toThrow('La ficha del animal está cerrada');

    expect(repositorioClinica.registrarAdministracion).not.toHaveBeenCalled();
    expect(repositorioClinica.descontarStock).not.toHaveBeenCalled();
    expect(medicamento.stock).toBe(20);
  });
});
