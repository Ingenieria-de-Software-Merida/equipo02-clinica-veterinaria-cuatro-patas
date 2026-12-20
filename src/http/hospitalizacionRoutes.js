const express = require('express');
const { crearMiddlewareAcceso } = require('./acceso');
const { BusinessRuleError } = require('../domain/BusinessRuleError');

const ID_ANIMAL_REQUERIDO = 'Falta el animal que se quiere hospitalizar';

/**
 * Comprueba que la petición trae el animal: idAnimal tiene que ser un texto no vacío.
 * Si no, responde 400 antes de llegar al servicio, y no se ocupa ningún box.
 */
function leerIdAnimal(cuerpo) {
  const idAnimal = cuerpo?.idAnimal;
  if (typeof idAnimal !== 'string' || idAnimal.trim() === '') {
    throw new BusinessRuleError(400, ID_ANIMAL_REQUERIDO);
  }
  return idAnimal;
}

/**
 * Rutas de la HU-06 (SDD 5.3). No tienen reglas: pasan la petición al servicio y
 * responden con lo que devuelve. Si el servicio lanza un BusinessRuleError, createApp
 * responde con su código y su motivo. Solo un veterinario puede hospitalizar (401 sin
 * x-usuario, 403 con otro perfil). Sin un idAnimal válido responde 400.
 */
function crearRutasHospitalizacion(gestor, controlAcceso) {
  const rutas = express.Router();

  rutas.post('/', crearMiddlewareAcceso(controlAcceso, 'POST /hospitalizaciones'), (req, res) => {
    const hospitalizacion = gestor.hospitalizar({ idAnimal: leerIdAnimal(req.body) });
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