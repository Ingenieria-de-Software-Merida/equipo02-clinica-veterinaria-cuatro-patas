
const ERRORES = {
  SIN_IDENTIDAD: {
    code: 'SIN_IDENTIDAD',
    status: 401,
    reason: 'Falta la cabecera x-usuario',
  },

  SIN_PERMISO: {
    code: 'SIN_PERMISO',
    status: 403,
    reason: 'El perfil del usuario no tiene permiso para esta operación',
  },

  // HU-01 · Registrar cita
  ANIMAL_NO_EXISTE: {
    code: 'ANIMAL_NO_EXISTE',
    status: 404,
    reason: 'No existe el animal indicado',
  },

  FICHA_CERRADA: {
    code: 'FICHA_CERRADA',
    status: 409,
    reason: 'La ficha del animal está cerrada',
  },

  DURACION_REQUERIDA: {
    code: 'DURACION_REQUERIDA',
    status: 400,
    reason: 'Una cirugía necesita la duración que indique el veterinario',
  },

  SIN_ESPECIALISTA: {
    code: 'SIN_ESPECIALISTA',
    status: 400,
    reason: 'No hay ningún veterinario que pueda atender esta especie',
  },

  SIN_HUECO: {
    code: 'SIN_HUECO',
    status: 409,
    reason: 'No hay ningún veterinario libre en esa franja',
  },

  OCUPADA: {
    code: 'OCUPADA',
    status: 409,
    reason: 'El veterinario ya tiene una cita en esa franja',
  },

  TIPO_NO_VALIDO: {
    code: 'TIPO_NO_VALIDO',
    status: 400,
    reason: 'El tipo de cita no es válido',
  },

  ORIGEN_NO_VALIDO: {
    code: 'ORIGEN_NO_VALIDO',
    status: 400,
    reason: 'El origen de la cita no es válido',
  },

  INICIO_NO_VALIDO: {
    code: 'INICIO_NO_VALIDO',
    status: 400,
    reason: 'La fecha de inicio no es válida',
  },

  QUIROFANO_OCUPADO: {
    code: 'QUIROFANO_OCUPADO',
    status: 409,
    reason: 'El quirófano está ocupado en esa franja',
  },

  // HU-06 · Ingresar un animal en un box libre
  SIN_BOX_LIBRE: {
    code: 'SIN_BOX_LIBRE',
    status: 409,
    reason: 'No hay ningún box libre',
  },

   // HU-07 · Confirmar animal y dosis antes de administrar
  SIN_PRESCRIPCION: {
    code: 'SIN_PRESCRIPCION',
    status: 409,
    reason: 'El animal no tiene un tratamiento en curso para este medicamento',
  },

  DOSIS_NO_COINCIDE: {
    code: 'DOSIS_NO_COINCIDE',
    status: 409,
    reason: 'La dosis indicada no coincide con la prescrita',
  },
};

module.exports = { ERRORES };
