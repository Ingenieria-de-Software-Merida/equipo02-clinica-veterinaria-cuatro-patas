const express = require('express');
const { crearMiddlewareAcceso } = require('./acceso');

/**
 * Rutas de la HU-01 (SDD 5.3). Solo un auxiliar de recepción puede registrar citas: lo
 * comprueba el middleware de acceso. Las reglas están en GestorCitas; si lanza un
 * BusinessRuleError, createApp responde con su código y su motivo.
 *
 * @param {GestorCitas} gestor Gestor de citas.
 * @param {ControlAcceso} controlAcceso Control de acceso con los usuarios de la clínica.
 * @returns {import('express').Router} Las rutas de /citas.
 */
function crearRutasCitas(gestor, controlAcceso) {
  const rutas = express.Router();

  rutas.post('/', crearMiddlewareAcceso(controlAcceso, 'POST /citas'), (req, res, next) => {
    try {
      const cita = gestor.registrarCita({
        idAnimal: req.body.idAnimal,
        tipo: req.body.tipo,
        inicio: req.body.inicio,
        duracion: req.body.duracion,
        origen: req.body.origen,
      });
      res.status(201).json({
        id: cita.id,
        idAnimal: cita.idAnimal,
        idVeterinario: cita.idVeterinario,
        tipo: cita.tipo,
        origen: cita.origen,
        inicio: cita.inicio,
        fin: cita.fin,
        estado: cita.estado,
      });
    } catch (error) {
      next(error);
    }
  });

  return rutas;
}

module.exports = { crearRutasCitas };
