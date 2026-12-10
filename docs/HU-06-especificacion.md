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

{ "idHospitalizacion": 8, "idAnimal": "luna", "numeroBox": 8, "fechaIngreso": "2026-12-10T10:00:00.000Z" }

**Errores:**

| Código | Motivo | Cuándo |
|---|---|---|
| 403 | SIN_PERMISO | El usuario no tiene permiso para hospitalizar |
| 404 | ANIMAL_NO_EXISTE | El idAnimal no corresponde a ningún animal |
| 409 | FICHA_CERRADA | El animal no tiene la ficha abierta |
| 409 | SIN_BOX_LIBRE | Los 8 boxes están ocupados ("No hay ningún box libre") |

## 7. Pruebas previstas

Unitarias (`test/unit/HU-06-ingresar-animal.test.js`):

| Prueba | Resultado esperado |
|---|---|
| 7 boxes ocupados | Se asigna el box libre (8) |
| 8 boxes ocupados | Error SIN_BOX_LIBRE y no se registra |
| Usuario sin permiso | Error SIN_PERMISO |
| Animal que no existe | Error ANIMAL_NO_EXISTE |
| Ficha cerrada | Error FICHA_CERRADA |

HTTP (`test/http/HU-06-ingresar-animal.test.js`):

| Prueba | Resultado esperado |
|---|---|
| POST con un box libre | 201 con numeroBox |
| POST con los 8 boxes ocupados | 409 SIN_BOX_LIBRE |
| POST sin permiso | 403 SIN_PERMISO |
| POST con animal inexistente | 404 ANIMAL_NO_EXISTE |