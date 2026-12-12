const { InMemoryRepository } = require('./InMemoryRepository');
const { Medicamento } = require('../domain/Medicamento');
const {
  AdministracionControlada,
} = require('../domain/AdministracionControlada');

class RepositorioClinica {
  constructor({
    medicamentos = [],
    administraciones = [],
  } = {}) {
    this.medicamentos = new InMemoryRepository(
      medicamentos.map((datos) =>
        datos instanceof Medicamento ? datos : new Medicamento(datos)
      )
    );

    this.administraciones = new InMemoryRepository(
      administraciones.map((datos) =>
        datos instanceof AdministracionControlada
          ? datos
          : new AdministracionControlada(datos)
      )
    );
  }

  buscarMedicamento(idMedicamento) {
    return this.medicamentos.findById(idMedicamento);
  }

  registrarAdministracion(administracion) {
    if (!(administracion instanceof AdministracionControlada)) {
      throw new Error('La administración no es válida');
    }

    return this.administraciones.save(administracion);
  }

  descontarStock(idMedicamento, cantidad) {
    const medicamento = this.buscarMedicamento(idMedicamento);

    if (!medicamento) {
      const error = new Error('El medicamento no existe');
      error.code = 'MEDICAMENTO_NO_EXISTE';
      error.reason = 'MEDICAMENTO_NO_EXISTE';
      throw error;
    }

    medicamento.descontar(cantidad);

    return medicamento;
  }

  bajoMinimo() {
    return this.medicamentos.findAll((medicamento) =>
      medicamento.estaBajoMinimo()
    );
  }
}

module.exports = { RepositorioClinica };
