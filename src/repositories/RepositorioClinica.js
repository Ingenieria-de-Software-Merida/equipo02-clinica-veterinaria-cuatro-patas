
const { InMemoryRepository } = require('./InMemoryRepository');
const { Medicamento } = require('../domain/Medicamento');
const { AdministracionControlada } = require('../domain/AdministracionControlada');

class RepositorioClinica {
  constructor({ medicamentos = [], administraciones = [] } = {}) {
    this.medicamentos = new InMemoryRepository(
      medicamentos.map(datos =>
        datos instanceof Medicamento
          ? datos
          : new Medicamento(datos)
      )
    );

    this.administraciones = new InMemoryRepository();

    // Registrar también las administraciones iniciales
    // aplicando las mismas reglas de solo inserción.
    administraciones.forEach(datos => {
      const administracion =
        datos instanceof AdministracionControlada
          ? datos
          : new AdministracionControlada(datos);

      this.registrarAdministracion(administracion);
    });
  }

  buscarMedicamento(idMedicamento) {
    return this.medicamentos.findById(idMedicamento);
  }

  registrarAdministracion(administracion) {
    if (!(administracion instanceof AdministracionControlada)) {
      throw new Error('La administración no es válida');
    }

    // Si ya tiene ID y ese ID existe, no se puede sobrescribir.
    if (
      administracion.id !== undefined &&
      this.administraciones.findById(administracion.id) !== null
    ) {
      const error = new Error(
        'La administración ya está registrada y no se puede modificar'
      );
      error.code = 'ADMINISTRACION_YA_REGISTRADA';
      error.reason = 'ADMINISTRACION_YA_REGISTRADA';
      throw error;
    }

    // Guardar primero para que el repositorio pueda asignar el ID.
    const guardada = this.administraciones.save(administracion);

    // Impedir que se cambien los campos de la administración registrada.
    Object.freeze(guardada);

    return guardada;
  }

  descontarStock(idMedicamento, cantidad) {
    const medicamento = this.buscarMedicamento(idMedicamento);

    if (!medicamento) {
      const error = new Error('El medicamento no existe');
      error.code = 'MEDICAMENTO_NO_EXISTE';
      error.reason = 'MEDICAMENTO_NO_EXISTE';
      throw error;
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error(
        'La cantidad a descontar debe ser un entero positivo'
      );
    }

    if (medicamento.stock - cantidad < 0) {
      const error = new Error('No hay stock suficiente');
      error.code = 'STOCK_INSUFICIENTE';
      error.reason = 'STOCK_INSUFICIENTE';
      throw error;
    }

    medicamento.descontar(cantidad);

    return medicamento;
  }

  bajoMinimo() {
    return this.medicamentos.findAll(
      medicamento => medicamento.estaBajoMinimo()
    );
  }
}

module.exports = { RepositorioClinica };
