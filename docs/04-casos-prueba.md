# Fase C — Diseño de casos de prueba

16 casos: **6 positivos**, **6 negativos/límite**, **3 de recuperación** y **1 extremo a extremo**.
Todos se automatizan; el nombre de cada prueba en `tests/` empieza con el ID del caso, de modo que
la salida de Vitest se puede trazar directamente a esta tabla.

| ID | Tipo | Requisito | Atributo ISO/IEC 25010 | Precondición / datos | Resultado esperado | Automatización |
|---|---|---|---|---|---|---|
| CP-01 | Positivo | RF-01 | Adecuación funcional | Repositorio vacío; título "Preparar informe", prioridad `alta` | Tarea id 1, estado `pendiente`, prioridad `alta`, fechas registradas; sin prioridad → `media` | `tests/gestor.test.js` |
| CP-02 | Positivo | RF-02 | Adecuación funcional | 3 tareas en estados distintos | `listar()` devuelve 3; `listar({estado:'completada'})` devuelve solo la completada | `tests/gestor.test.js` |
| CP-03 | Positivo | RF-02 | Adecuación funcional | Tarea id 1 existente | `obtener(1)` y `obtener('1')` devuelven la misma tarea | `tests/gestor.test.js` |
| CP-04 | Positivo | RF-03 | Adecuación funcional | Tarea pendiente | Pasa a `en_progreso` y luego `completada`; `actualizadaEn` cambia y `creadaEn` no | `tests/gestor.test.js` |
| CP-05 | Positivo | RF-04 | Adecuación funcional | 2 tareas | `eliminar(1)` borra solo la 1; la 2 queda intacta | `tests/gestor.test.js` |
| CP-06 | Positivo | RF-05 | Fiabilidad | Crear tareas con una instancia | Una instancia nueva sobre el mismo archivo ve los mismos datos | `tests/repositorio.test.js` |
| CN-07 | Negativo | RNF-01 | Capacidad de interacción | Título `""`, `"   "`, `undefined`, `42` | Error `VALIDACION`; el archivo no cambia | `tests/validacion.test.js` |
| CL-08 | Límite | RNF-01 | Capacidad de interacción | Título de 1, 100 y 101 caracteres; descripción de 500 y 501 | 1 y 100 aceptados; 101 rechazado; 500 aceptada; 501 rechazada | `tests/validacion.test.js` |
| CN-09 | Negativo | RF-03, RNF-01 | Adecuación funcional | Estado `hecho`, prioridad `urgente` | Error `VALIDACION`; la tarea conserva su estado | `tests/gestor.test.js` |
| CN-10 | Negativo | RNF-01, RNF-02 | Capacidad de interacción | IDs `99`, `0`, `-1`, `"abc"`, `1.5` | `99` → `NO_ENCONTRADO`; el resto → `VALIDACION` | `tests/gestor.test.js` |
| CL-11 | Límite | RNF-04 | Seguridad · integridad | Crear 3 tareas, eliminar la 1, crear otra | El nuevo ID no repite ninguno existente; eliminar un ID borra exactamente una tarea | `tests/gestor.test.js` |
| CR-12 | Recuperación | RNF-03 | Fiabilidad · recuperabilidad | El archivo y su carpeta no existen | `listar()` devuelve `[]` sin error; al crear, se generan carpeta y archivo | `tests/repositorio.test.js` |
| CR-13 | Recuperación | RNF-03 | Fiabilidad · recuperabilidad | Archivo con JSON inválido (`{"tareas": [`) | No se lanza excepción; el original se conserva como `*.corrupto-<marca>`; se informa un aviso; se puede seguir trabajando | `tests/repositorio.test.js` |
| CR-14 | Recuperación | RNF-03 | Fiabilidad · tolerancia a fallos | JSON válido con estructura incorrecta (`[]`, `{}`, `{"tareas": 5}`) | Mismo comportamiento que CR-13 | `tests/repositorio.test.js` |
| CE-15 | Extremo a extremo | RF-01–RF-04, RNF-02 | Capacidad de interacción | Ejecutar `node src/cli.js` como proceso real | Flujo completo con código 0; entrada inválida → código 1; ID inexistente → código 2; ninguna salida contiene `at ` (traza de pila) | `tests/cli.test.js` |
| CN-16 | Negativo | RNF-02 | Fiabilidad · tolerancia a fallos | Ruta de datos no escribible (un directorio ocupa el lugar del archivo) | Error `PERSISTENCIA` (código de salida 3) con mensaje claro, sin traza | `tests/repositorio.test.js`, `tests/cli.test.js` |

## Cobertura de requisitos por los casos

| Requisito | Casos |
|---|---|
| RF-01 Crear | CP-01, CN-07, CL-08, CE-15 |
| RF-02 Consultar | CP-02, CP-03, CN-10 |
| RF-03 Actualizar estado | CP-04, CN-09, CE-15 |
| RF-04 Eliminar | CP-05, CL-11, CE-15 |
| RF-05 Persistencia | CP-06, CR-12 |
| RNF-01 Validación | CN-07, CL-08, CN-09, CN-10 |
| RNF-02 Errores | CN-10, CE-15, CN-16 |
| RNF-03 Recuperabilidad | CR-12, CR-13, CR-14 |
| RNF-04 Integridad | CL-11 |
| RNF-05 Mantenibilidad | Cobertura y mutación sobre toda la suite (Fase D) |
