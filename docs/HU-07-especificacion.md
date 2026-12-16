# HU-07 · Confirmar animal y dosis antes de administrar

**Caso de uso:** CU-07 · **Prioridad:** Must · **Puesto:** Por confirmar · **Responsable:** Por confirmar

## Historia

Como veterinario, quiero que el sistema me confirme el animal y la dosis antes de administrar, para no equivocarme de dosis ni de animal.

## Criterios de aceptación

| Criterio | Dado | Cuando | Entonces |
|---|---|---|---|
| CA1 | Una prescripción de 2 ml para «Luna» | El veterinario registra 5 ml | El sistema avisa de que la dosis no coincide y pide confirmación expresa |
| CA2 | Un medicamento de uso controlado con stock 20 | Se confirma una administración de 2 unidades | Queda registrada la administración con animal, dosis, fecha y hora y veterinario, y el stock pasa a 18 |
| CA3 | Un lote con caducidad 31/10/2026 y fecha actual 12/11/2026 | Se selecciona ese lote | El sistema avisa de que está caducado y pide otro |

## Reglas de negocio

| Regla | Qué dice | Valor límite que se prueba |
|---|---|---|
| CA1 | La dosis administrada debe compararse con la dosis prescrita en el tratamiento en curso | Prescrita: 2 ml; indicada: 5 ml. Sin confirmación se rechaza; con confirmación expresa se permite continuar |
| CA2 | La administración debe quedar registrada y el stock debe descontarse | Stock inicial: 20; unidades consumidas: 2; stock restante: 18 |
| CA3 | No se permite administrar medicamentos de lotes caducados | Caducidad 31/10/2026 y fecha de comprobación 12/11/2026: se rechaza con LOTE_CADUCADO |

**Importante:** la dosis administrada y las unidades consumidas del stock son conceptos diferentes. La dosis indica la cantidad administrada al animal; las unidades consumidas indican cuánto stock se descuenta. En la implementación, `unidadesConsumidas` es opcional y tiene valor predeterminado 1.

## 5. Diseño (SDD v1.2)

| Apartado | Qué se usa |
|---|---|
| 2.1-2.2 Clases | `EntradaHistorial` para consultar la prescripción; `Medicamento` para comprobar caducidad y stock; `AdministracionControlada` para registrar la administración |
| 2.4 Contrato | `GestorAtencion.registrarAdministracion(...)` |
| 3.1-3.2 Datos | `MEDICAMENTO` representa lotes concretos; `ADMINISTRACION_CONTROLADA` registra animal, medicamento, veterinario, fecha y hora, dosis y referencia de corrección |
| 4.1 Actividad | No se ha especificado un diagrama de actividad para HU-07 |
| 4.2 Secuencia | Pendiente de confirmar en el SDD |

## 6. Endpoint

`POST /administraciones`

**Cabecera:** `x-usuario: vet-1`

**Petición:**

```json
{
  "idAnimal": "luna",
  "idMedicamento": "med-1",
  "dosis": 2
}
```

**Respuesta correcta (201):**

```json
{
  "id": 1,
  "idAnimal": "luna",
  "idMedicamento": "med-1",
  "lote": "L-24A",
  "dosis": 2,
  "fechaHora": "2026-12-21T10:00:00",
  "idVeterinario": "vet-1",
  "stockRestante": 18,
  "bajoMinimo": false
}
```

**Errores:**

| Código | Motivo | Cuándo |
|---|---|---|
| 403 | SIN_PERMISO | El usuario no tiene permiso para registrar administraciones |
| 404 | ANIMAL_NO_EXISTE | El identificador no corresponde a ningún animal |
| 409 | FICHA_CERRADA | El animal tiene la ficha cerrada |
| 409 | Discrepancia de dosis | La dosis indicada no coincide con la prescrita y no se ha confirmado |
| 400 | LOTE_CADUCADO | El lote seleccionado está caducado |

## 7. Datos de prueba

### Medicamentos

| ID | Medicamento | Lote | Uso controlado | Caducidad | Stock | Stock mínimo |
|---|---|---|---|---|---:|---:|
| med-1 | Morfina | L-24A | Sí | 31/12/2026 | 20 | 10 |
| med-2 | Morfina | L-23Z | Sí | 31/10/2026 | 5 | Según datos de prueba |

### Historial

| ID | Animal | Tipo | Descripción |
|---|---|---|---|
| e-1 | Luna | TRATAMIENTO | Morfina, dosis prescrita 2 ml, en curso |
| e-2 | Luna | VACUNA | Importe 40 €, pendiente de facturar |
| e-3 | Luna | CONSULTA | Importe 40 €, pendiente de facturar |
| e-4 | Nala | VACUNA | Importe 40 €, pendiente de facturar |

## 8. Pruebas previstas

**Unitarias** (`test/unit/`):

| Prueba | Resultado esperado |
|---|---|
| Dosis indicada diferente de la prescrita | Se solicita confirmación |
| Dosis diferente con confirmación expresa | Se permite registrar la administración |
| Administración de 2 unidades con stock 20 | Stock restante 18 |
| Diferentes unidades consumidas | Se descuenta la cantidad indicada, independientemente de la dosis |
| Lote caducado el día anterior | Se rechaza con LOTE_CADUCADO |
| Lote cuya caducidad coincide con el día de comprobación | Se acepta |
| Lote caducado ayer | Se rechaza |

**HTTP** (`test/http/HU-07-administraciones.test.js`):

| Prueba | Resultado esperado |
|---|---|
| POST con dosis diferente y sin confirmación | 409 por discrepancia |
| POST con dosis diferente y confirmación | 201 |
| POST con administración de 2 unidades | 201 y stock restante 18 |
| POST con lote caducado | 400 LOTE_CADUCADO |
| POST sin usuario autorizado | 403 SIN_PERMISO |

## 9. Alcance

Esta historia implementa el registro de administraciones y sus comprobaciones asociadas.

No modifica la lógica de hospitalización de HU-06.
