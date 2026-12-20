# HU-06 · Ingresar un animal en un box libre

**Caso de uso:** CU-06 · **Prioridad:** Must · **Puesto:** 3 · **Responsable:** Jesús Nieto Muñoz

## Historia

Como veterinario, quiero ingresar un animal en un box libre, para controlar su evolución.

## Criterios de aceptación (SRS v1.2)

| Criterio | Dado | Cuando | Entonces |
|---|---|---|---|
| CA1 | 7 de los 8 boxes ocupados | Se hospitaliza un animal | Se le asigna el box libre y quedan 8 de 8 ocupados |
| CA2 | Los 8 boxes ocupados | Se intenta hospitalizar | El sistema avisa de que no hay box libre y no registra el ingreso |

## Reglas de negocio

| Regla | Qué dice | Valor límite que se prueba |
|---|---|---|
| RN-10 | Solo se hospitaliza un animal si hay un box libre (8 boxes en total) | 7 boxes ocupados: se asigna el que queda libre y se ingresa; 8 ocupados: se rechaza con SIN_BOX_LIBRE |

Los boxes se numeran del 1 al 8; un box está ocupado si tiene una hospitalización activa.

## 5. Diseño (SDD v1.2)

| Apartado | Qué se usa |
|---|---|
| 2.1-2.2 Clases | Hospitalizacion (idAnimal, numeroBox, fechaIngreso, fechaAlta) |
| 2.4 Contrato | GestorAtencion.hospitalizar(idAnimal) |
| 3.1-3.2 Datos | numero_box de 1 a 8; abierta si fecha_alta es nula; un box solo puede tener una hospitalizacion abierta |
| 4.1 Actividad | No hay diagrama para HU-06 |
| 4.2 Secuencia | Secuencia 3 (CU-06 Asignar Box) |

## 6. Endpoint

`POST /hospitalizaciones`

**Petición:** cabecera `x-usuario` y cuerpo con el animal a ingresar.

{ "idAnimal": "luna" }

**Respuesta correcta (201):**

{ "idHospitalizacion": 8, "idAnimal": "luna", "numeroBox": 8, "fechaIngreso": "2026-12-10" }

**Errores:**

| Código | Motivo | Cuándo |
|---|---|---|
| 400 | — | Falta `idAnimal` o no es un texto no vacío ("Falta el animal que se quiere hospitalizar") |
| 401 | SIN_IDENTIDAD | Falta la cabecera `x-usuario` o no es de ningún usuario |
| 403 | SIN_PERMISO | El usuario no es veterinario |
| 404 | ANIMAL_NO_EXISTE | El idAnimal no corresponde a ningún animal |
| 409 | FICHA_CERRADA | El animal no tiene la ficha abierta |
| 409 | SIN_BOX_LIBRE | Los 8 boxes están ocupados ("No hay ningún box libre") |

## 7. Pruebas

Unitarias:

| Archivo | Prueba | Resultado esperado |
|---|---|---|
| `test/unit/HU-06-Hospitalizacion.test.js` | Hospitalización válida; sin animal; box fuera de 1 a 8; sin fecha | Se crea o lanza error |
| `test/unit/HU-06-RepositorioHospitalizaciones.test.js` | 0, 7 y 8 boxes ocupados; guardar en box libre u ocupado | Box 1, box 8, ninguno; `GUARDADA` o `BOX_OCUPADO` |
| `test/unit/HU-06-hospitalizar.test.js` | `HU-06 CA1 · con 7 boxes ocupados, asigna el box libre y quedan 8 de 8 ocupados` | Box 8 |
| `test/unit/HU-06-hospitalizar.test.js` | `HU-06 CA2 · con los 8 boxes ocupados, avisa de que no hay box libre y no registra el ingreso` | 409 SIN_BOX_LIBRE |
| `test/unit/HU-06-hospitalizar.test.js` | `HU-06 · inválida · un animal que no existe se rechaza con 404` / `… con la ficha cerrada se rechaza con 409` | 404 / 409 |

HTTP (`test/http/HU-06-hospitalizar.test.js`):

| Prueba | Resultado esperado |
|---|---|
| `HU-06 CA1 · responde 201 con la hospitalización en el box libre` | 201 con el box 8 |
| `HU-06 CA2 · responde 409 si los 8 boxes están ocupados` | 409 SIN_BOX_LIBRE |
| `HU-06 · con 0 boxes ocupados asigna el box 1` | 201 con el box 1 |
| `HU-06 · responde 404 si el animal no existe` | 404 ANIMAL_NO_EXISTE |
| `HU-06 · responde 409 si la ficha del animal está cerrada` | 409 FICHA_CERRADA |
| `HU-06 · responde 401 sin la cabecera x-usuario` | 401 SIN_IDENTIDAD |
| `HU-06 · responde 403 si quien hospitaliza es un auxiliar` | 403 SIN_PERMISO |
| `HU-06 · inválida · responde 400 si el cuerpo no trae idAnimal` / `… si la petición no tiene cuerpo` | 400 |
| `HU-06 · inválida · responde 400 si idAnimal es vacío / solo espacios / un número / nulo` | 400 |
| `HU-06 · inválida · un rechazo por entrada no válida no ocupa ningún box` | 201 con el box 8 en la petición siguiente |
