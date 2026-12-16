
const express = require('express');
const { crearMiddlewareAcceso } = require('./acceso');

function crearRutasAdministracion(gestor, controlAcceso) {
  const rutas = express.Router();

  rutas.post(
    '/',
    crearMiddlewareAcceso(controlAcceso, 'POST /administraciones'),
    (req, res, next) => {
      try {
        const administracion = gestor.registrarAdministracion({
          idAnimal: req.body.idAnimal,
          idMedicamento: req.body.idMedicamento,
          dosis: req.body.dosis,
          unidadesConsumidas: req.body.unidadesConsumidas ?? 1,
          idUsuario: req.usuario.id,
          confirmar: req.body.confirmar ?? false,
        });

        const medicamento = gestor.repositorioClinica.buscarMedicamento(
          administracion.idMedicamento
        );

        res.status(201).json({
          id: administracion.id,
          idAnimal: administracion.idAnimal,
          idMedicamento: administracion.idMedicamento,
          lote: administracion.lote,
          dosis: administracion.dosis,
          fechaHora: administracion.fechaHora.toISOString(),
          idVeterinario: administracion.idVeterinario,
          stockRestante: medicamento.stock,
          bajoMinimo: medicamento.estaBajoMinimo(),
        });
      } catch (error) {
        next(error);
      }
    }
  );

  return rutas;
}

module.exports = { crearRutasAdministracion };
