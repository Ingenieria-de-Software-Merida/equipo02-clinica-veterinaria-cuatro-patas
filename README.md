# Clínica Veterinaria Cuatro Patas · MVP

Backend de gestión de la Clínica Veterinaria Cuatro Patas; este MVP permite registrar citas, ingresar animales en un box libre, administrar medicamentos de uso controlado y emitir facturas con IVA y las ventajas del plan de salud.

Equipo 02: Rodrigo Vicente, Jesús Nieto Muñoz, Sergio Rodríguez Sáenz, Andrés García Claro - Ingeniería del Software - Centro Universitario de Mérida - Curso 2026–2027

> **Plantilla.** Los apartados A a D explican qué trae la plantilla, qué se hace el primer día y el tutorial. El tutorial no es parte de vuestro trabajo: se borra antes de la v1.0.0, y con él este recuadro y los apartados A a D. Los apartados 1 a 6 son vuestro README: sustituid cada texto entre `< >` y no dejéis ninguno vacío.

## A. Qué trae la plantilla

Un backend en Node.js 22 y Express, con los datos en memoria. Las pruebas unitarias (Jest) y HTTP (Supertest) se ejecutan con una sola orden: `npm test`.

| Fichero | Qué es |
|---|---|
| `src/app.js` | `createApp(dependencies)`: monta las rutas de cada historia sin abrir ningún puerto, y convierte un `BusinessRuleError` en su código y `{ "reason": "…" }` |
| `src/server.js` · `data/preloaded.json` | Arranca el backend con los datos precargados: `npm start`, puerto 3000 |
| `src/repositories/InMemoryRepository.js` | Repositorio en un `Map`: `save`, `findById`, `findAll(condición)` y `delete` |
| `src/domain/BusinessRuleError.js` | Error con el código HTTP y el texto del criterio |
| `src/clock.js` | `systemClock`, la hora real, y `fixedClock(fecha)`, una hora fija para las pruebas |
| `test/unit/skeleton.test.js` · `test/http/app.test.js` | Las 7 pruebas del esqueleto |
| `.github/workflows/ci.yml` | Solo comentarios: la integración continua la escribís vosotros (apartado B) |
| `.github/ISSUE_TEMPLATE/` · `.github/pull_request_template.md` | Plantillas de las tarjetas (historia y tarea) y de la pull request |

El resto es el **tutorial**: la HU-12 · Reservar sala de ATENEA, con una clase por cada pieza del SDD y una prueba de cada tipo.

| Fichero | En el SDD | Qué hace |
|---|---|---|
| `src/domain/Interval.js` | Intervalo | Franja [inicio, fin); `overlaps` dice si se solapa con otra (RN-07) |
| `src/domain/RoomBooking.js` | Reserva de sala | Nace «pendiente de llegada» (`PENDING_ARRIVAL`) |
| `src/services/GeneralBookingPolicy.js` | PoliticaGeneral (Strategy) | Datos completos, 1 o 2 horas, 7 días de antelación como máximo, de 3 personas a la capacidad de la sala → `400` |
| `src/repositories/RoomBookingRepository.js` | RepositorioReservas (ADR-02) | Solape y máximo de 2 reservas activas por usuario, comprobados al registrar → `409` |
| `src/services/InMemoryNoticeService.js` | ServicioAvisos | Implementación falsa del aviso al usuario |
| `src/services/RoomBookingService.js` | ServicioReservas | Coordina la política, el repositorio y el aviso |
| `src/http/roomBookingRoutes.js` | Módulo Salas | `POST /room-bookings` → `201` con la reserva |
| `test/unit/HU-12-book-room.test.js` | — | 30 pruebas en seis bloques: una clase del dominio, un criterio una prueba, particiones de equivalencia, valores límite, entradas inválidas y dobles de prueba (mock y fake) |
| `test/http/HU-12-book-room.test.js` | — | 9 pruebas HTTP: el código de estado y el cuerpo de cada criterio |

Criterios de la HU-12 (SRS v1.2): **CA1** la sala 3 (6 plazas), libre de 10:00 a 12:00, se reserva de 10:00 a 12:00 para 5 personas. **CA2** con la sala reservada de 10:00 a 11:00, de 10:00 a 12:00 se rechaza y de 11:00 a 12:00 se acepta. **CA3** una franja de 3 horas no se permite. **CA4** con 2 reservas activas, otra se rechaza con «Máximo de 2 reservas activas». **CA5** 2 personas, o más de 7 días de antelación, no se permiten.

## B. El primer día

1. **Invitación e instalación (cada miembro).** Aceptad la invitación a la organización `<organización>` que llega a vuestro correo `@alumnos.unex.es` (o en `https://github.com/orgs/<organización>/invitation`). Instalad Node.js 22, que trae npm (<https://nodejs.org/en/download>, eligiendo la v22), y Git (<https://git-scm.com/downloads>). En una terminal nueva, comprobad `node --version` (v22), `npm --version` y `git --version`.
2. **Repositorio.** En `https://github.com/<organización>/plantilla-mvp`, **Use this template → Create a new repository**: Owner `<organización>`, nombre `equipo-XX-nombre-del-proyecto` en minúsculas, con guiones y sin tildes (en global, `global-biblioteca-universitaria-atenea`), **Private**. Después, **Settings → Collaborators and teams → Add teams**: vuestro equipo, con rol **Write**.
3. **Integración continua.** Abrid `.github/workflows/ci.yml` con el lápiz, escribid el YAML debajo de cada comentario sin borrarlos y guardad con **Commit changes** en `main`: es el único commit sin pull request. En **Actions**, el trabajo **Construir y probar** muestra sus cinco pasos: los cuatro primeros en verde y el de las pruebas **en rojo, con 4 pruebas que fallan**. Es lo esperado: son las del tutorial (apartado C).
4. **Proteger `main`.** **Settings → Rules → Rulesets → New branch ruleset**: nombre `Proteger main`, **Active**, sin nadie en Bypass list, **Add target → Include default branch**. Reglas: Restrict deletions, Block force pushes, **Require a pull request before merging** con 1 aprobación y **Require status checks to pass** con `Construir y probar`. Comprobad que el lápiz de `README.md` ya no deja guardar en `main`.
5. **El tutorial** (apartado C): vuestra primera pull request.
6. **Tablero.** En la organización, **Projects → New project → Board**, con el nombre `MVP · <repositorio>`. En **Manage access**, vuestro equipo con **Write**, y en el repositorio, **Projects → Link a project**.
   - Columnas (campo Status): Product Backlog, Sprint Backlog, En curso, En revisión y Hecho.
   - Campos: Prioridad (Must, Should, Could, Won't), Puesto (número), Sprint (iteración semanal desde el 5/12), Inicio, Fin y SDD (texto).
   - Vistas: «Tablero» y «Product Backlog» (tabla con `label:historia`, ordenada por Puesto).
   - Workflows: Item added to project → Product Backlog; Auto-add to project con `is:issue`; Item closed → Hecho; Auto-close issue.
   - Etiquetas del repositorio: `historia`, `tarea`, `tarea común` y `MVP`.
7. **Product Backlog.** Una tarjeta por historia (plantilla **Historia de usuario**) con Prioridad y Puesto; las del MVP, con la etiqueta `MVP` y su responsable. Las tareas (plantilla **Tarea del sprint**, título `[HU-xx] …`) son sub-issues de su historia, con Sprint, Inicio, Fin y SDD. Las tareas comunes llevan la etiqueta `tarea común`.

Después, cada cambio sigue el mismo camino: rama `feature/HU-xx-…`, primero el commit de la prueba (en rojo) y después el del código (en verde), pull request con `Closes #n`, y fusión con la CI en verde y la aprobación de otra persona. Una vez, con vuestro código, una pull request en rojo que GitHub no deja fusionar y su corrección: sus enlaces van en el apartado 5.

Lo que añadís vosotros va en `docs/`: la especificación de cada historia en `docs/HU-xx-especificacion.md` (historia, criterios con sus valores, reglas, apartados del SDD y endpoints), los diagramas del SDD en `docs/modelos/` y las capturas de la vista «Tablero» en `docs/tablero/`: `01-product-backlog.png` (4/12), `02-inicio-sprint-1.png` (6/12), `03-inicio-sprint-2.png` (12/12) y `04-v1.0.0.png` (20/12).

## C. Tutorial: de rojo a verde

La plantilla trae una línea mal a propósito. Cada miembro clona el repositorio y ejecuta las pruebas:

```text
git config --global user.name "Nombre Apellido"
git config --global user.email "el-correo-de-vuestra-cuenta-de-GitHub"
git clone https://github.com/<organización>/<repositorio>.git
cd <repositorio>
npm install
npm test
```

`npm install` instala las dependencias en `node_modules/`, que no se sube. Si avisa de vulnerabilidades, son de las dependencias de Jest y no del backend: no ejecutéis `npm audit fix`, que cambia `package-lock.json`.

Fallan 4 pruebas de 46, y sus nombres dicen qué se incumple:

- `HU-12 RN-07 · de 09:00 a 10:00 frente a 10:00–11:00: se solapan = false`, y la misma de 11:00 a 12:00.
- `HU-12 CA2 · acepta la franja que empieza cuando acaba la otra`, en la prueba unitaria y en la HTTP.

El error está en `src/domain/Interval.js`, línea 41: `overlaps` compara con `<=`. Las franjas son [inicio, fin): el fin no forma parte de la franja, así que de 10:00 a 11:00 y de 11:00 a 12:00 no se solapan. Lo arregla un miembro con la primera pull request, y otro la revisa:

1. `git switch -c tutorial/franjas-contiguas`
2. En este README, poned el nombre del proyecto (línea 1) y el del equipo (línea 5). Después, `git commit -am "Pone el nombre del proyecto y del equipo"` y `git push -u origin tutorial/franjas-contiguas`.
3. En GitHub, **Compare & pull request**, sin la línea `Closes` (no cierra ninguna tarjeta). **Construir y probar** sale en rojo y GitHub no deja fusionar.
4. En la línea 41, los dos `<=` pasan a `<`: `return this.start < other.end && other.start < this.end;`. Con `npm test`, 46 en verde. Después, `git commit -am "HU-12 CA2: una franja puede empezar cuando acaba otra"` y `git push`.
5. La CI sale en verde. Otro miembro la aprueba (**Files changed → Review changes → Approve**) y se fusiona. Cada miembro hace `git switch main`, `git pull` y `npm test`: 46 en verde.

Del tutorial se copia la forma, no el código. Cada regla va en la clase donde la pone vuestro SDD y el servicio solo coordina. Las pruebas siguen los seis bloques de `test/unit/HU-12-book-room.test.js`, y las HTTP comprueban el código y el cuerpo de la respuesta. Cada prueba prepara sus propios datos (`setUp`, `buildApp`), fija «hoy» con `fixedClock` y empieza su nombre por el criterio: `'HU-xx CAn · …'`.

## D. Antes de la v1.0.0 (domingo 20/12, 23:59)

1. **Quitar el tutorial**, con una pull request:

   ```text
   git rm src/domain/Interval.js src/domain/RoomBooking.js src/services/GeneralBookingPolicy.js src/services/RoomBookingService.js src/services/InMemoryNoticeService.js src/repositories/RoomBookingRepository.js src/http/roomBookingRoutes.js test/unit/HU-12-book-room.test.js test/http/HU-12-book-room.test.js
   ```

   Quitad también las líneas marcadas «Tutorial HU-12» en `src/app.js` y `src/server.js`, con su comentario, y las colecciones `rooms` y `bookings` de `data/preloaded.json`. Si vuestro dominio usa una de estas clases, como `Interval`, se queda, con sus pruebas en el fichero de vuestra historia. `git grep -n "HU-12" -- src test data` no tiene que encontrar nada, y `npm test`, terminar en verde.
2. **Cerrar el README y el tablero**, con la última pull request: el README sin este recuadro ni los apartados A a D y sin ningún texto entre `< >`, todas las tarjetas del MVP en Hecho y la captura `docs/tablero/04-v1.0.0.png`.
3. **Etiquetar y entregar.** Con `main` actualizada y en verde, `git tag v1.0.0` y `git push origin v1.0.0`. La URL del repositorio, en el Campus Virtual. Si antes del plazo hay que cambiar algo, el cambio entra por pull request y la etiqueta se vuelve a poner: `git tag -d v1.0.0`, `git push origin --delete v1.0.0` y otra vez las dos órdenes anteriores.

## 1. Qué hace

Este MVP implementa las cuatro historias Must de los primeros puestos del Product Backlog, una por miembro del equipo. La especificación completa de cada una está en `docs/HU-xx-especificacion.md`.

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

### HU-12 · Emitir factura con IVA y las ventajas del plan

Como auxiliar de recepción, quiero emitir la factura con IVA y las ventajas del plan aplicadas, para cobrar el importe correcto.

- **CA1.** Dado un propietario con el plan al día y una vacuna de 40,00 € sin IVA, cuando se emite la factura, entonces la vacuna figura por 34,00 € (15 % de descuento) más IVA.
- **CA2.** Dado un propietario con el plan no al día y la misma vacuna, cuando se emite la factura, entonces la vacuna figura por 40,00 € más IVA.
- **CA3.** Dado un animal en custodia compartida, cuando se emite la factura, entonces sale solo a nombre del responsable del pago y solo él la recibe.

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

### `POST /facturas` · HU-12

Petición aceptada (CA1):

```http
POST /facturas
Content-Type: application/json
x-usuario: aux-1

{ "idAnimal": "luna", "idsEntradas": ["e-2", "e-3"] }
```

Respuesta: `201`

```json
{
  "numero": "F-2026-0001",
  "fecha": "2026-12-21",
  "destinatario": "prop-1",
  "lineas": [
    { "entrada": "e-2", "tipo": "VACUNA", "tarifa": 40.00, "importe": 34.00 },
    { "entrada": "e-3", "tipo": "CONSULTA", "tarifa": 40.00, "importe": 40.00 }
  ],
  "baseImponible": 74.00,
  "iva": 15.54,
  "total": 89.54,
  "estado": "PENDIENTE"
}
```

Petición rechazada (la misma entrada facturada dos veces, RF-13):

```http
POST /facturas
Content-Type: application/json
x-usuario: aux-1

{ "idAnimal": "luna", "idsEntradas": ["e-2"] }
```

Respuesta: `409`

```json
{ "reason": "La entrada e-2 ya está facturada" }
```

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
| `src/domain/` | Clases del dominio y sus estados (Cita, Animal, Hospitalizacion, Medicamento, AdministracionControlada, Factura…) | 2.2 |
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
| `HU-12 CA1 · vacuna de 40 € con plan al día: 34,00 € + IVA = 41,14 €` | Unitaria | HU-12 CA1 |
| `HU-12 CA1 · responde 201 con el descuento aplicado` | HTTP | HU-12 CA1 |
| `HU-12 CA2 · vacuna de 40 € sin plan al día: 40,00 € + IVA = 48,40 €` | Unitaria | HU-12 CA2 |
| `HU-12 CA2 · responde 201 sin descuento` | HTTP | HU-12 CA2 |
| `HU-12 CA3 · con custodia compartida sale a nombre del responsable del pago` | Unitaria | HU-12 CA3 |
| `HU-12 CA3 · responde 201 con el responsable como destinatario` | HTTP | HU-12 CA3 |

Los nombres son los que tendrán las pruebas al escribirlas; si alguno cambia en el código, se cambia aquí.

## 5. Evidencias de CI

- Ejecución correcta: https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48767030130
- Ejecución roja que impidió fusionar (HU-01, la consulta a 25 minutos rompe CA1): https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48766366356 · pull request https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/pull/58
- Corrección en verde (la consulta vuelve a 20 minutos, en la misma pull request): https://github.com/Ingenieria-de-Software-Merida/equipo02-clinica-veterinaria-cuatro-patas/actions/runs/48767022558

## 6. Datos precargados

Con `npm start`, el backend arranca con estos datos. Las pruebas no los usan: cada una prepara los suyos.

| Colección | Qué contiene | Historia que lo usa |
|---|---|---|
| `usuarios` | `aux-1` (AUXILIAR); `vet-1` (VETERINARIO, sin especialidades); `vet-2` (VETERINARIO, exóticos); `vet-3` (VETERINARIO, jefe) | Todas |
| `animales` | `luna`, perra de Ana, con un tratamiento en curso de morfina (`med-1`, 2 ml); `kiwi`, hurón de Bruno; `nala`, gata de Bruno en custodia compartida con Carla; `toby`, perro con la ficha cerrada; y `rex`, `coco`, `max`, `bimba`, `lola`, `thor` y `simba`, ingresados en los boxes 1 a 7 | Todas |
| `animales` · propietarios | Cada animal lleva su propietario responsable y, si la hay, la custodia compartida: `prop-1` Ana, `prop-2` Bruno, `prop-3` Carla | HU-12 |
| `horario` | De 9:00 a 20:00 | HU-01 |
| `citas` | Una cirugía de `vet-3` el 20/11/2026 de 9:00 a 11:00 (quirófano ocupado) | HU-01: peticiones de `POST /citas` |
| `hospitalizaciones` | Boxes 1 a 7 ocupados; el 8, libre | HU-06: peticiones de `POST /hospitalizaciones` |
| `medicamentos` | `med-1` morfina, lote L-24A, controlado, caduca el 31/12/2026, stock 20, mínimo 10; `med-2` morfina, lote L-23Z, controlado, caducado el 31/10/2026, stock 5, mínimo 10 | HU-07: peticiones de `POST /administraciones` |
