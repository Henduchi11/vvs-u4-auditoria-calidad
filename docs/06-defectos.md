# Registro de defectos

Defectos encontrados en la **primera ejecución** (6 de diciembre de 2026, 09:20) de la suite
automatizada. Evidencia: `evidencias/01-primera-ejecucion.txt` y `evidencias/01-cli-defectos-antes.txt`.
Severidades según `docs/02-criterios-aceptacion.md`.

| ID | Caso que lo detecta | Descripción | Severidad | Estado |
|---|---|---|---|---|
| DEF-01 | CL-11 | El ID se calcula como `tareas.length + 1`. Tras eliminar una tarea, la siguiente repite un ID existente (3 tareas, se elimina la 1, la nueva recibe id 3). Después, `eliminar(3)` borra **dos** tareas. | Alta | Abierto |
| DEF-02 | CR-13, CE-15 | Con un archivo JSON corrupto, `RepositorioJSON.leer()` lanza `SyntaxError`; todas las operaciones fallan y la CLI muestra una traza de pila con rutas internas. La aplicación queda inutilizable hasta editar el archivo a mano. | Crítica | Abierto |
| DEF-03 | CR-14 | Con JSON válido pero sin el arreglo `tareas` (`[]`, `{}`, `null`), `leer()` devuelve `undefined` o lanza `TypeError`; `crear()` falla al hacer `push`. | Alta | Abierto |
| DEF-04 | CN-07 | Se aceptan títulos formados solo por espacios (`"   "`) y los títulos no se recortan. Se guardan tareas "invisibles" en el listado. | Media | Abierto |
| DEF-05 | CN-16 | Los errores de lectura del sistema de archivos (p. ej. `EISDIR`) no se convierten en `ErrorPersistencia`: la CLI termina con código 1 (como si fuera error de validación) y traza de pila en vez de código 3. | Media | Abierto |
