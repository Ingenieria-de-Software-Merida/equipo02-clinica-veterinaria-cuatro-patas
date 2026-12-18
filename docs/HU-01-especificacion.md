# HU-01 · Registrar cita en un hueco libre del veterinario adecuado

**Caso de uso:** CU-01 · **Prioridad:** Must · **Puesto:** 1 · **Responsable:** Rodrigo Vicente

## Historia

Como auxiliar de recepción, quiero registrar la cita en un hueco libre del veterinario adecuado, para no dar dos citas a la misma hora.

## Criterios de aceptación (SRS v1.2)

| Criterio | Dado | Cuando | Entonces |
|---|---|---|---|
| CA1 | Un veterinario con la agenda libre de 10:00 a 10:30 el 20/11/2026 | Se registra una consulta a las 10:00 | La cita ocupa de 10:00 a 10:20 |
| CA2 | El quirófano ocupado de 9:00 a 11:00 el 20/11/2026 | Se intenta citar una cirugía a las 10:00 ese día | El sistema no lo permite y propone el siguiente hueco con quirófano libre |
| CA3 | Un hurón y un veterinario sin especialidad en exóticos | Se intenta citar con ese veterinario | El sistema no lo ofrece como opción |

## Reglas de negocio

| Regla | Qué dice | Valor límite que se prueba |
|---|---|---|
| RN-02 | Una cirugía solo se cita si el quirófano y el veterinario están libres durante toda su duración | Quirófano ocupado de 9:00 a 11:00: una cirugía a las 11:00 entra; una de 8:00 a 9:00 también |
| RN-11 | Una cita solo se registra si hay un hueco libre de al menos su duración | Consulta de 10:00 a 10:20: otra a las 10:20 entra y a las 10:19 no |
| RN-12 | Consulta 20 minutos, vacunación 15 minutos, cirugía la que indique el veterinario | Consulta → 20 min; vacunación → 15 min; cirugía sin duración → rechazo |
| RN-13 | Los animales exóticos solo los atienden veterinarios con esa especialidad | Hurón → solo el veterinario de exóticos |

Las franjas van de inicio a fin sin incluir el fin, [inicio, fin): una cita que acaba a las 10:20 y otra que empieza a las 10:20 no se solapan.

## Diseño (SDD v1.2)

| Apartado del SDD | Qué se usa | Dónde va en el código |
|---|---|---|
| 2.1–2.2 Clases | Cita (tipo, origen, inicio, fin, estado; `solapaCon`, `usaQuirofano`), Animal, Usuario | `src/domain/` |
| 2.4 Contratos | `GestorCitas.registrarCita(idAnimal, tipo, inicio, duracion, origen)` | `src/services/` |
| 3.1 Datos | Tabla CITA; el quirófano no tiene tabla: lo ocupa la cita de tipo CIRUGIA | `src/repositories/` |
| 3.2 Integridad | RN-11 (sin solapes del veterinario) y RN-02 (un solo quirófano), comprobados al guardar | `src/repositories/` |
| 4.1 Actividad 1 · 4.2 Secuencia 1 | Orden de las comprobaciones y de los errores | `src/services/` |

Orden de las comprobaciones (secuencia 1): permiso → animal → ficha abierta → duración según el tipo → veterinario libre y apto para la especie → guardar (solape del veterinario y, si es cirugía, del quirófano).

### Decisiones que no están en el SDD

- **Siguiente hueco con el quirófano ocupado (CA2).** En el SDD solo SIN_HUECO devuelve el siguiente hueco. Aquí QUIROFANO_OCUPADO también lo da: se busca desde el fin de la cirugía que bloquea una franja con quirófano y veterinario libres.
- **Horario de la clínica.** Hace falta para proponer un hueco y no está en el SRS ni en el SDD. Se fija en `data/preloaded.json`: de 9:00 a 20:00.
- **Veterinario asignado.** Si hay varios libres y aptos, se asigna el de id menor, para que el resultado sea siempre el mismo.
- **CA3.** La operación no recibe el veterinario: «no lo ofrece como opción» significa que nunca se asigna un veterinario que no puede atender la especie.
- **Cómo se busca el siguiente hueco.** De 5 en 5 minutos desde la hora pedida, el mismo día y sin salir del horario; si no queda ninguno, el rechazo termina con «No queda ningún hueco libre ese día». SIN_HUECO también lo propone.
- **El hurón es exótico.** Se añade a `EspecieExotica.js`, que solo tenía iguana, serpiente y tortuga.
- **Entradas con formato incorrecto (400).** Tipo de cita, origen o fecha de inicio no válidos: TIPO_NO_VALIDO, ORIGEN_NO_VALIDO e INICIO_NO_VALIDO. Se comprueban antes que el animal.
- **Permisos.** Solo el auxiliar registra citas; lo comprueba el middleware de acceso de la ruta (401 sin `x-usuario`, 403 con otro perfil), no el gestor.

### Diferencias con el SDD 2.4

- `Cita.duracionPara(tipo, duracion)` es un método nuevo de Cita: da la duración de RN-12 o `null` si una cirugía no la trae.
- `RepositorioCitas.guardar(cita)` devuelve el resultado (CREADA, OCUPADA o QUIROFANO_OCUPADO) en lugar de lanzar el error, como el repositorio del tutorial; el gestor lo convierte en el rechazo.
- `RepositorioCitas.veterinarioLibre(idsCandidatos, cita)` recibe los veterinarios ya filtrados por especie, en lugar de la especie; SIN_ESPECIALISTA lo decide el gestor.
- `RepositorioCitas.quirofanoLibre(cita)` es nuevo: lo usa la búsqueda del siguiente hueco.

## Endpoint

### `POST /citas`

Cabecera `x-usuario` con el id de un usuario con perfil AUXILIAR.

Petición:

```json
{
  "idAnimal": "luna",
  "tipo": "CONSULTA",
  "inicio": "2026-11-20T10:00:00",
  "origen": "MOSTRADOR"
}
```

- `tipo`: CONSULTA, VACUNACION o CIRUGIA.
- `duracion`: minutos; solo en CIRUGIA, y obligatoria en ese caso.
- `origen`: TELEFONO, WEB o MOSTRADOR.

Respuesta `201`:

```json
{
  "id": 1,
  "idAnimal": "luna",
  "idVeterinario": "vet-1",
  "tipo": "CONSULTA",
  "origen": "MOSTRADOR",
  "inicio": "2026-11-20T10:00:00",
  "fin": "2026-11-20T10:20:00",
  "estado": "PROGRAMADA"
}
```

### Rechazos

Todos responden `{ "reason": "<texto>" }`, con el `BusinessRuleError` de la plantilla.

| Error (SDD 2.4) | Código | reason |
|---|---|---|
| Falta x-usuario | 401 | Hay que indicar el usuario en la cabecera x-usuario |
| SIN_PERMISO | 403 | Tu perfil no permite registrar citas |
| ANIMAL_NO_EXISTE | 404 | No existe el animal indicado |
| DURACION_REQUERIDA | 400 | Una cirugía necesita la duración que indique el veterinario |
| SIN_ESPECIALISTA | 400 | No hay ningún veterinario que pueda atender esta especie |
| FICHA_CERRADA | 409 | La ficha del animal está cerrada |
| SIN_HUECO | 409 | No hay ningún veterinario libre en esa franja. Siguiente hueco: `<fecha y hora>` |
| QUIROFANO_OCUPADO | 409 | El quirófano está ocupado en esa franja. Siguiente hueco: `<fecha y hora>` |
| OCUPADA | 409 | El veterinario ya tiene una cita en esa franja |

400: la petición no cumple una regla por sí misma · 404: no existe · 409: choca con lo que ya está guardado.

## Pruebas previstas

Fichero `test/unit/HU-01-registrar-cita.test.js` (servicio, con `fixedClock`) y `test/http/HU-01-registrar-cita.test.js` (Supertest sobre `createApp`). Cada prueba crea sus propios datos.

| Criterio | Caso | Resultado esperado |
|---|---|---|
| HU-01 CA1 | Consulta a las 10:00 con el veterinario libre | 201, de 10:00 a 10:20 |
| HU-01 CA1 · límite | Otra consulta a las 10:20 / a las 10:19, con un solo veterinario | 201 / 409 SIN_HUECO con siguiente hueco 10:20 |
| HU-01 CA1 · límite | Vacunación a las 10:00 | De 10:00 a 10:15 |
| HU-01 CA2 | Cirugía de 60 min a las 10:00, quirófano ocupado de 9:00 a 11:00 | 409 QUIROFANO_OCUPADO, siguiente hueco 11:00 |
| HU-01 CA2 · límite | Cirugía de 60 min a las 11:00 / a las 8:00 | 201 / 201 |
| HU-01 CA2 · inválida | Cirugía sin duración | 400 DURACION_REQUERIDA |
| HU-01 CA3 | Hurón, solo un veterinario sin exóticos | 400 SIN_ESPECIALISTA |
| HU-01 CA3 | Hurón, los dos veterinarios libres | 201, asignado al de exóticos |
| HU-01 · inválidas | Animal que no existe / ficha cerrada / usuario sin perfil de auxiliar | 404 / 409 / 403 |