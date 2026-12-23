# Clínica Veterinaria Cuatro Patas · MVP

Backend de gestión de la Clínica Veterinaria Cuatro Patas; este MVP permite registrar citas, ingresar animales en un box libre y administrar medicamentos de uso controlado.

Equipo 02: Rodrigo Vicente, Jesús Nieto Muñoz, Sergio Rodríguez Sáenz, Andrés García Claro - Ingeniería del Software - Centro Universitario de Mérida - Curso 2026–2027

## 1. Qué hace

El MVP del equipo eran las cuatro historias Must de los primeros puestos del Product Backlog, una por miembro; están implementadas tres: HU-01, HU-07 y HU-06. La especificación completa de cada una está en `docs/HU-xx-especificacion.md`.

### HU-01 · Registrar cita en un hueco libre del veterinario adecuado

Como auxiliar de recepción, quiero registrar la cita en un hueco libre del veterinario adecuado, para no dar dos citas a la misma hora.

- **CA1.** Dado un veterinario con la agenda libre de 10:00 a 10:30 el 20/11/2026, cuando se registra una consulta a las 10:00, entonces la cita ocupa de 10:00 a 10:20.
- **CA2.** Dado el quirófano ocupado de 9:00 a 11:00 el 20/11/2026, cuando se intenta citar una cirugía a las 10:00 ese día, entonces el sistema no lo permite y propone el siguiente hueco con quirófano libre.
- **CA3.** Dado un hurón y un veterinario sin especialidad en exóticos, cuando se intenta citar con ese veterinario, entonces el sistema no lo ofrece como opción.

### HU-07 · Confirmar animal y dosis antes de administrar

Como veterinario, quiero que el sistema me confirme el animal y la dosis antes de administrar, para no equivocarme de dosis ni de animal.

- **CA1.** Dada una prescripción de 2 ml para «Luna», cuando el veterinario registra 5 ml, entonces el sistema avisa de que no coincide y pide confirmación expresa.
- **CA2.** Dado un medicamento de uso controlado con stock 20, cuando se confirma una administración de 2 unidades, entonces queda registrado animal, dosis, fecha y hora y veterinario, y el stock pasa a 18.
- **CA3.** Dado un lote con caducidad 31/10/2026 y fecha actual 12/11/2026, cuando se selecciona ese lote, entonces el sistema avisa de que está caducado y pide otro.

### HU-06 · Ingresar un animal en un box libre

Como veterinario, quiero ingresar un animal en un box libre, para controlar su evolución.

- **CA1.** Dados 7 de los 8 boxes ocupados, cuando se hospitaliza un animal, entonces se le asigna el box libre y quedan 8 de 8 ocupados.
- **CA2.** Dados los 8 boxes ocupados, cuando se intenta hospitalizar, entonces el sistema avisa de que no hay box libre y no registra el ingreso.

## 2. Endpoints

Todas las peticiones llevan la cabecera `x-usuario` con el id de un usuario de `data/preloaded.json` (apartado 6): el perfil decide si puede hacer la operación. Los rechazos responden `{ "reason": "…" }`: `400` si la petición incumple una regla por sí misma, `403` si el perfil no puede, `404` si no existe lo que se pide y `409` si choca con lo que ya está guardado.

### `POST /citas` · HU-01

Petición aceptada (CA1):

```http
POST /citas
Content-Type: application/json
x-usuario: aux-1

{ "idAnimal": "luna", "tipo": "CONSULTA", "inicio": "2026-11-20T10:00:00", "origen": "MOSTRADOR" }
```

Respuesta: `201`

```json
{ "id": 2, "idAnimal": "luna", "idVeterinario": "vet-1", "tipo": "CONSULTA", "origen": "MOSTRADOR", "inicio": "2026-11-20T10:00:00", "fin": "2026-11-20T10:20:00", "estado": "PROGRAMADA" }
```

Petición rechazada (CA2):

```http
POST /citas
Content-Type: application/json
x-usuario: aux-1

{ "idAnimal": "luna", "tipo": "CIRUGIA", "inicio": "2026-11-20T10:00:00", "duracion": 60, "origen": "MOSTRADOR" }
```

Respuesta: `409`

```json
{ "reason": "El quirófano está ocupado en esa franja. Siguiente hueco: 2026-11-20T11:00" }
```

### `POST /administraciones` · HU-07

Petición aceptada (CA2):

```http
POST /administraciones
Content-Type: application/json
x-usuario: vet-1

{ "idAnimal": "luna", "idMedicamento": "med-1", "dosis": 2 }
```

Respuesta: `201`

```json
{ "id": 1, "idAnimal": "luna", "idMedicamento": "med-1", "lote": "L-24A", "dosis": 2, "fechaHora": "2026-12-21T10:00:00", "idVeterinario": "vet-1", "stockRestante": 18, "bajoMinimo": false }
```

Petición rechazada (CA1):

```http
POST /administraciones
Content-Type: application/json
x-usuario: vet-1

{ "idAnimal": "luna", "idMedicamento": "med-1", "dosis": 5 }
```

Respuesta: `409`

```json
{ "reason": "La dosis indicada (5 ml) no coincide con la prescrita (2 ml) para Luna: hay que confirmarla" }
```

Con `"confirmar": true` en el cuerpo, la misma petición se acepta. Con `"idMedicamento": "med-2"` (lote caducado, CA3) responde `400` con `{ "reason": "El lote está caducado: elige otro lote" }`.

### `POST /hospitalizaciones` · HU-06

Petición aceptada (CA1, con 7 boxes ocupados):

```http
POST /hospitalizaciones
Content-Type: application/json
x-usuario: vet-1

{ "idAnimal": "luna" }
```

Respuesta: `201`

```json
{ "idHospitalizacion": 8, "idAnimal": "luna", "numeroBox": 8, "fechaIngreso": "2026-12-21" }
```

Petición rechazada (CA2, ya con los 8 boxes ocupados):

```http
POST /hospitalizaciones
Content-Type: application/json
x-usuario: vet-1

{ "idAnimal": "kiwi" }
```

Respuesta: `409`

```json
{ "reason": "No hay ningún box libre" }
```

Otros rechazos: con `"idAnimal": "fantasma"` responde `404` (`No existe el animal indicado`); con `"idAnimal": "toby"` (ficha cerrada) responde `409` (`La ficha del animal está cerrada`); con `x-usuario: aux-1` responde `403` (solo un veterinario puede hospitalizar) y sin la cabecera `x-usuario`, `401`.

Si falta `idAnimal`, está vacío o no es un texto, responde `400` (`Falta el animal que se quiere hospitalizar`).

## 3. Construir y probar

Requisitos: Node.js 22, que trae npm (<https://nodejs.org/en/download>), y Git.

| Paso | Orden |
|---|---|
| Instalar las dependencias | `npm install` |
| Ejecutar todas las pruebas (unitarias y HTTP) | `npm test` |
| Ejecutar las de una historia | `npx jest -t "HU-01"` |
| Arrancar el backend | `npm start` · http://localhost:3000 |

Estructura del código:

| Carpeta | Capa | Apartado del SDD |
|---|---|---|
| `src/http/` | Rutas de Express: reciben la petición, llaman al servicio y responden | 5.3 |
| `src/services/` | Reglas de negocio de cada historia (GestorCitas, GestorAtencion, GestorAdministracion, ControlAcceso, políticas de tarifa) | 2.4 |
| `src/domain/` | Clases del dominio y sus estados (Cita, Animal, Hospitalizacion, Medicamento, AdministracionControlada, Usuario…) | 2.2 |
| `src/repositories/` | Datos en memoria (`InMemoryRepository`), con las reglas de integridad de 3.2 | 3 |
| `data/preloaded.json` | Datos con los que arranca el backend | 3 |
| `test/unit/` · `test/http/` | Pruebas con Jest y con Supertest | — |
| `docs/` | Especificación de cada historia, diagramas del SDD (`docs/modelos/`) y capturas del tablero (`docs/tablero/`) | — |

## 4. Pruebas

| Prueba | Tipo | Criterio que comprueba |
|---|---|---|
| `HU-01 CA1 · una consulta a las 10:00 ocupa de 10:00 a 10:20` | Unitaria (Cita) | HU-01 CA1 |
| `HU-01 RN-12 · una cita de tipo %s (duración indicada: %s) dura %i minutos` (consulta 20, vacunación 15, cirugía la indicada) | Unitaria (Cita) | HU-01 CA1 |
| `HU-01 RN-11 · una consulta a las %s frente a otra de 10:00 a 10:20: se solapan = %s` (9:40, 9:41, 10:00, 10:19, 10:20) | Unitaria (Cita) | HU-01 CA1 |
| `HU-01 RN-11 · con vet-1 citado de 10:00 a 10:20, una consulta de %s a las %s: %s` | Unitaria (RepositorioCitas) | HU-01 CA1 |
| `HU-01 CA1 · registra la consulta de 10:00 a 10:20 con un veterinario libre` | Unitaria (GestorCitas) | HU-01 CA1 |
| `HU-01 RN-11 · con un solo veterinario citado de 10:00 a 10:20, una consulta a las %s: %i` (10:19 → 409, 10:20 → 201) | Unitaria (GestorCitas) | HU-01 CA1 |
| `HU-01 CA1 · responde 201 con la consulta de 10:00 a 10:20` | HTTP | HU-01 CA1 |
| `HU-01 RN-02 · con el quirófano ocupado de 9:00 a 11:00, una cita de tipo %s a las %s: %s` | Unitaria (RepositorioCitas) | HU-01 CA2 |
| `HU-01 CA2 · con el quirófano ocupado de 9:00 a 11:00 propone las 11:00` | Unitaria (GestorCitas) | HU-01 CA2 |
| `HU-01 CA2 · el hueco propuesto tiene libres el quirófano y también el veterinario` | Unitaria (GestorCitas) | HU-01 CA2 |
| `HU-01 RN-02 · con el quirófano ocupado de 9:00 a 11:00, una cirugía de 60 min a las %s se acepta` (8:00 y 11:00) | Unitaria (GestorCitas) | HU-01 CA2 |
| `HU-01 CA2 · responde 409 con el siguiente hueco si el quirófano está ocupado` | HTTP | HU-01 CA2 |
| `HU-01 CA3 · el hurón es un animal exótico` | Unitaria (Animal) | HU-01 CA3 |
| `HU-01 CA3 · un hurón se cita con el veterinario de exóticos y nunca con otro` | Unitaria (GestorCitas) | HU-01 CA3 |
| `HU-01 CA3 · un hurón sin veterinario de exóticos se rechaza con 400` | Unitaria (GestorCitas) | HU-01 CA3 |
| `HU-01 CA3 · responde 201 con el hurón citado con el veterinario de exóticos` | HTTP | HU-01 CA3 |
| `HU-01 CA3 · responde 400 si no hay veterinario de exóticos para el hurón` | HTTP | HU-01 CA3 |
| `HU-01 · inválida · %s se rechaza con 400` (tipo, origen y fecha de inicio) y `HU-01 · inválida · un animal que no existe / con la ficha cerrada` | Unitaria (GestorCitas) | HU-01 |
| `HU-01 · responde 404 si el animal no existe`, `… 401 sin la cabecera x-usuario`, `… 403 si quien registra la cita es un veterinario` | HTTP | HU-01 |
| `HU-07 CA1 · pide confirmación si la dosis no coincide con la prescrita` | Unitaria | HU-07 CA1 |
| `HU-07 CA1 · responde 409 con la dosis prescrita` | HTTP | HU-07 CA1 |
| `HU-07 CA2 · registra la administración y el stock pasa de 20 a 18` | Unitaria | HU-07 CA2 |
| `HU-07 CA2 · stock %i y dosis 2: aceptada = %s` (2 sí, 1 no) | Unitaria | HU-07 CA2 |
| `HU-07 CA2 · responde 201 con el stock restante` | HTTP | HU-07 CA2 |
| `HU-07 CA3 · rechaza el lote caducado el 31/10/2026` | Unitaria | HU-07 CA3 |
| `HU-07 CA3 · lote que caduca %s: aceptado = %s` (hoy sí, ayer no) | Unitaria | HU-07 CA3 |
| `HU-07 CA3 · responde 400 con el lote caducado` | HTTP | HU-07 CA3 |
| `con todos los boxes libres, el primero libre es el 1`, `con 7 boxes ocupados, el libre es el 8`, `con los 8 boxes ocupados, no hay ninguno libre` | Unitaria (RepositorioHospitalizaciones) | HU-06 CA1, CA2 |
| `HU-06 CA1 · con 7 boxes ocupados, asigna el box libre y quedan 8 de 8 ocupados` | Unitaria (GestorAtencion) | HU-06 CA1 |
| `HU-06 CA1 · responde 201 con la hospitalización en el box libre` | HTTP | HU-06 CA1 |
| `HU-06 · con 0 boxes ocupados asigna el box 1` | HTTP | HU-06 CA1 |
| `HU-06 CA2 · con los 8 boxes ocupados, avisa de que no hay box libre y no registra el ingreso` | Unitaria (GestorAtencion) | HU-06 CA2 |
| `HU-06 CA2 · responde 409 si los 8 boxes están ocupados` | HTTP | HU-06 CA2 |
| `HU-06 · inválida · un animal que no existe se rechaza con 404` / `… con la ficha cerrada se rechaza con 409` | Unitaria (GestorAtencion) | HU-06 |
| `HU-06 · responde 404 si el animal no existe`, `… 409 si la ficha del animal está cerrada`, `… 401 sin la cabecera x-usuario`, `… 403 si quien hospitaliza es un auxiliar` | HTTP | HU-06 |
| `HU-06 · inválida · responde 400 si el cuerpo no trae idAnimal`, `… si la petición no tiene cuerpo`, `… si idAnimal es %s` | HTTP | HU-06 |

Los nombres son los que tendrán las pruebas al escribirlas; si alguno cambia en el código, se cambia aquí.

## 5. Evidencias de CI

- Ejecución correcta: https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48767030130
- Ejecución roja que impidió fusionar (HU-01, la consulta a 25 minutos rompe CA1): https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48766366356 · pull request https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/pull/58
- Corrección en verde (la consulta vuelve a 20 minutos, en la misma pull request): https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48767022558
- HU-06, ejecución roja: https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48792749850 · pull request https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/pull/62
- HU-06, corrección en verde: https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48793519985

## 6. Datos precargados

Con `npm start`, el backend arranca con estos datos. Las pruebas no los usan: cada una prepara los suyos.

| Colección | Qué contiene | Historia que lo usa |
|---|---|---|
| `usuarios` | `aux-1` (AUXILIAR); `vet-1` (VETERINARIO, sin especialidades); `vet-2` (VETERINARIO, exóticos); `vet-3` (VETERINARIO, jefe) | Todas |
| `animales` | `luna`, perra de Ana, con un tratamiento en curso de morfina (`med-1`, 2 ml); `kiwi`, hurón de Bruno; `nala`, gata de Bruno en custodia compartida con Carla; `toby`, perro con la ficha cerrada; y `rex`, `coco`, `max`, `bimba`, `lola`, `thor` y `simba`, ingresados en los boxes 1 a 7 | Todas |
| `horario` | De 9:00 a 20:00 | HU-01 |
| `citas` | Una cirugía de `vet-3` el 20/11/2026 de 9:00 a 11:00 (quirófano ocupado) | HU-01: peticiones de `POST /citas` |
| `hospitalizaciones` | Boxes 1 a 7 ocupados; el 8, libre | HU-06: peticiones de `POST /hospitalizaciones` |
| `medicamentos` | `med-1` morfina, lote L-24A, controlado, caduca el 31/12/2026, stock 20, mínimo 10; `med-2` morfina, lote L-23Z, controlado, caducado el 31/10/2026, stock 5, mínimo 10 | HU-07: peticiones de `POST /administraciones` |
