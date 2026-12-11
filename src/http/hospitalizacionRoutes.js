const express = require('express');

/**
 * Rutas de la HU-06 (SDD 5.3). No tienen reglas: pasan la petición al servicio y
 * responden con lo que devuelve. Si el servicio lanza un BusinessRuleError, createApp
 * responde con su código y su motivo.
 */
function crearRutasHospitalizacion(gestor) {
  const rutas = express.Router();

  rutas.post('/', (req, res) => {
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