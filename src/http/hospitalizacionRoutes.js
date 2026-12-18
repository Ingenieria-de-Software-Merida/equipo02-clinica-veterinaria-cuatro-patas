const express = require('express');
const { crearMiddlewareAcceso } = require('./acceso');

/**
 * Rutas de la HU-06 (SDD 5.3). No tienen reglas: pasan la petición al servicio y
 * responden con lo que devuelve. Si el servicio lanza un BusinessRuleError, createApp
 * responde con su código y su motivo. Solo un veterinario puede hospitalizar (401 sin
 * x-usuario, 403 con otro perfil).
 */
function crearRutasHospitalizacion(gestor, controlAcceso) {
  const rutas = express.Router();

  rutas.post('/', crearMiddlewareAcceso(controlAcceso, 'POST /hospitalizaciones'), (req, res) => {
    const hospitalizacion = gestor.hospitalizar(req.body);
    res.status(201).json({
      idHospitalizacion: hospitalizacion.id,
      idAnimal: hospitalizacion.idAnimal,
      numeroBox: hospitalizacion.numeroBox,
      fechaIngreso: hospitalizacion.fechaIngreso.toISOString().slice(0, 10),
    });
  });

  return rutas;
}

module.exports = { crearRutasHospitalizacion };