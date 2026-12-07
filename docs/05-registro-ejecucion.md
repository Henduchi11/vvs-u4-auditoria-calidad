# Registro de ejecución de pruebas

Ambiente: Linux, Node.js 24.22.1, Vitest 5.1.2, @vitest/coverage-v8 5.1.2 (local) y GitHub Actions
con Node 22.x y 24.x. Datos en directorios temporales por prueba; reloj inyectado.

Un **caso** se considera aprobado solo si **todas** sus pruebas automatizadas pasan
(CE-15, CR-13 y CN-16 tienen más de una prueba).

## Ejecución 1 — primera ejecución (6 de diciembre de 2026, mañana)

Commit `test(fase-c): automatiza los 16 casos…`. Evidencia: `evidencias/01-primera-ejecucion.txt`,
`evidencias/01-cli-defectos-antes.txt`.

| Caso | Resultado | Observación | Defecto |
|---|---|---|---|
| CP-01 | Aprobado | | |
| CP-02 | Aprobado | | |
| CP-03 | Aprobado | | |
| CP-04 | Aprobado | | |
| CP-05 | Aprobado | | |
| CP-06 | Aprobado | | |
| CN-07 | **Fallido** | `"   "` se acepta como título | DEF-04 |
| CL-08 | Aprobado | | |
| CN-09 | Aprobado | | |
| CN-10 | Aprobado | | |
| CL-11 | **Fallido** | Nuevo ID repite uno existente (`expected 2 to be 3` en el conteo de IDs únicos) | DEF-01 |
| CR-12 | Aprobado | | |
| CR-13 | **Fallido** | `SyntaxError` al leer JSON corrupto | DEF-02 |
| CR-14 | **Fallido** | `leer()` devuelve `undefined` con `[]` / `{}` | DEF-03 |
| CE-15 | **Fallido** | Con archivo corrupto la CLI sale con código 1 y traza de pila | DEF-02 |
| CN-16 | **Fallido** | `EISDIR` sin tipificar; código 1 en vez de 3 | DEF-05 |

Resultado: 16/16 casos ejecutados, **10/16 aprobados (62,5 %)**, 11/18 pruebas en verde.
Se cumple el criterio de suspensión del plan para los casos de recuperación (DEF-02 crítico), por lo
que se corrige antes de continuar.

## Re-ejecuciones durante la corrección

| Corrección (commit) | Pruebas en verde | Casos que pasan a aprobado |
|---|---|---|
| `fix: DEF-01 …` | 12/18 | CL-11 |
| `fix: DEF-02 y DEF-03 …` | 15/18 | CR-13, CR-14 (CE-15 parcial) |
| `fix: DEF-05 …` | 17/18 | CN-16, CE-15 |
| `fix: DEF-04 …` | 18/18 | CN-07 |

## Incidencia de la suite: INC-01 (cobertura insuficiente)

Primera medición de cobertura tras las correcciones (`evidencias/02-cobertura-inicial.txt`):
sentencias 90,47 %, **ramas 81,01 %** → **no cumple CA-05 (ramas ≥ 85 %)**. Causa: los comandos
`ver`, `estado`, `eliminar` y el punto de entrada solo se ejercitaban en CE-15 mediante procesos
hijos, y v8 no instrumenta procesos hijos. No es un defecto del producto sino de la medición.
Acción: se extrae `principal()` a `src/cli.js` (el ejecutable `bin/tareas.js` queda en 3 líneas),
se añaden aserciones en proceso para CE-15/CR-13 y se elimina un parámetro por defecto sin uso.

## Ejecución 2 — re-ejecución final (6 de diciembre de 2026, noche)

Evidencia: `evidencias/03-reejecucion-final.txt`, `evidencias/04-cobertura-final.txt`,
`evidencias/05-mutacion.txt`, `evidencias/06-cli-demo-final.txt`.

| Caso | Pruebas | Resultado |
|---|---|---|
| CP-01 … CP-06 | 6 | Aprobados |
| CN-07, CL-08, CN-09, CN-10, CL-11 | 5 | Aprobados |
| CR-12, CR-13 (2), CR-14 | 4 | Aprobados |
| CE-15 (4) | 4 | Aprobado |
| CN-16 (2) | 2 | Aprobado |

Resultado: **16/16 casos aprobados (100 %)**, **20/20 pruebas en verde**, cobertura de ramas 96,1 %,
mutación 16/16. La misma suite se ejecuta en GitHub Actions (Node 22.x y 24.x) en cada push y PR.

## Sesión exploratoria ES-01 (no guionada)

Objetivo: buscar fallos fuera de los casos diseñados en la frontera de persistencia. Se editó el
archivo a mano con una tarea sin `id`. Resultado: la nueva tarea recibe `id: NaN` (guardado como
`null`) y queda inaccesible. Se registra **DEF-06** (abierto). Evidencia:
`evidencias/07-exploratoria-def06.txt`.
