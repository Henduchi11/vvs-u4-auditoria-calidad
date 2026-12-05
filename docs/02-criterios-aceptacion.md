# Fase A — Criterios de aceptación (fijados ANTES de probar)

Estos criterios se registran en el repositorio antes de escribir cualquier prueba, para que el
dictamen no se ajuste a los resultados. El historial de git lo demuestra: este archivo es anterior
al plan de pruebas y a la primera ejecución.

Los umbrales siguen el ejemplo didáctico de la guía (100 % de operaciones básicas cubiertas, cero
defectos críticos abiertos y ≥ 80 % de casos aprobados); no son exigencias de la norma. Algunos se
endurecen porque el producto es pequeño.

| ID | Criterio | Umbral | Tipo |
|---|---|---|---|
| CA-01 | Operaciones básicas (crear, consultar, actualizar estado, eliminar) cubiertas por al menos un caso aprobado | 100 % | Obligatorio |
| CA-02 | Casos de prueba aprobados en la ejecución final | ≥ 90 % (mínimo absoluto 80 %) | Obligatorio |
| CA-03 | Tasa de ejecución (casos ejecutados / diseñados) | 100 % | Obligatorio |
| CA-04 | Defectos abiertos de severidad crítica o alta | 0 | Obligatorio |
| CA-05 | Cobertura de código de `src/` (Vitest + v8) | Líneas ≥ 90 %, ramas ≥ 85 % | Obligatorio |
| CA-06 | Recuperación ante archivo ausente o corrupto | 0 caídas y el archivo original se conserva como respaldo | Obligatorio |
| CA-07 | Pipeline de integración continua | En verde sobre `main` | Obligatorio |
| CA-08 | Defectos abiertos de severidad media | ≤ 1, con plan | Condicionante |
| CA-09 | Puntuación de mutación (mutantes muertos / generados) | ≥ 80 % | Condicionante |

## Regla de dictamen

| Dictamen | Condición |
|---|---|
| **Aceptable** | Se cumplen todos los criterios obligatorios y condicionantes, y los riesgos residuales son bajos. |
| **Aceptable con condiciones** | Se cumplen todos los obligatorios, pero falla un condicionante o queda un riesgo residual medio que requiere una acción con fecha. |
| **Requiere correcciones** | Falla cualquier criterio obligatorio. |

## Severidad de defectos

| Severidad | Definición |
|---|---|
| Crítica | Caída del programa o pérdida/corrupción de datos sin forma de recuperarlos. |
| Alta | Resultado incorrecto en una operación básica o una operación que afecta a otra tarea. |
| Media | Entrada inválida aceptada o mensaje incorrecto, sin pérdida de datos. |
| Baja | Detalle cosmético o de documentación. |
