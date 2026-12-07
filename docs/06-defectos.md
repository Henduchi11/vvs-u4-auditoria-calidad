# Registro de defectos

Severidades según `docs/02-criterios-aceptacion.md`. DEF-01 a DEF-05 se detectaron en la **primera
ejecución** de la suite automatizada (`evidencias/01-primera-ejecucion.txt`); DEF-06 en la sesión
exploratoria ES-01 (`evidencias/07-exploratoria-def06.txt`).

| ID | Detectado por | Descripción | Severidad | Causa raíz | Corrección (commit) | Re-ejecución | Estado |
|---|---|---|---|---|---|---|---|
| DEF-01 | CL-11 | El ID se calculaba como `tareas.length + 1`; tras eliminar una tarea, la siguiente repetía un ID existente y `eliminar(3)` borraba **dos** tareas. | Alta | ID derivado del tamaño de la lista en vez de un contador. | `fix: DEF-01 IDs irrepetibles con contador ultimoId persistido` | CL-11 aprobado (+ regresión al eliminar el ID más alto) | Cerrado |
| DEF-02 | CR-13, CE-15 | Con JSON corrupto `leer()` lanzaba `SyntaxError`; todas las operaciones fallaban y la CLI mostraba la traza con rutas internas. | Crítica | `JSON.parse` sin manejo de error. | `fix: DEF-02 y DEF-03 recuperación…` | CR-13 y CE-15 aprobados | Cerrado |
| DEF-03 | CR-14 | Con JSON válido sin arreglo `tareas` (`[]`, `{}`, `null`) `leer()` devolvía `undefined` y `crear()` fallaba. | Alta | No se validaba la estructura. | `fix: DEF-02 y DEF-03 recuperación…` | CR-14 aprobado | Cerrado |
| DEF-04 | CN-07 | Se aceptaban títulos de solo espacios y no se recortaban. | Media | Se validaba la longitud sin `trim()`. | `fix: DEF-04 títulos con solo espacios…` | CN-07 aprobado | Cerrado |
| DEF-05 | CN-16 | Errores de lectura del sistema (`EISDIR`) no se tipificaban: código de salida 1 y traza de pila en lugar de código 3. | Media | `readFileSync` fuera del `try` de persistencia. | `fix: DEF-05 errores de lectura tipificados…` | CN-16 aprobado | Cerrado |
| DEF-06 | ES-01 (exploratoria) | Si el archivo contiene una tarea sin `id` numérico (edición manual o importación), la siguiente tarea creada recibe `id` `NaN`/`null` y no se puede consultar, actualizar ni eliminar. | Media | La validación de estructura comprueba el arreglo, no cada elemento. | Pendiente (mejora 1 del dictamen) | — | **Abierto** |

Justificación de la severidad de DEF-06: solo ocurre si el archivo se edita fuera de la aplicación,
no destruye datos existentes y se corrige editando el archivo; por eso es *Media* y no *Alta*. Aun así
viola la integridad (M6) y se trata como condición del dictamen.

## Resumen

| Severidad | Encontrados | Cerrados | Abiertos |
|---|---|---|---|
| Crítica | 1 | 1 | **0** |
| Alta | 2 | 2 | **0** |
| Media | 3 | 2 | **1** (DEF-06) |
| Baja | 0 | 0 | 0 |
| **Total** | **6** | **5** | **1** |
