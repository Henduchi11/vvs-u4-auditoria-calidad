# Fase D — Métricas, limitaciones y riesgos residuales

## 1. Indicadores de la prueba

| Indicador | Fórmula | Ejecución 1 | Ejecución final |
|---|---|---|---|
| Casos aprobados | aprobados / ejecutados | 10 / 16 = **62,5 %** | 16 / 16 = **100 %** |
| Tasa de ejecución | ejecutados / diseñados | 16 / 16 = **100 %** | 16 / 16 = **100 %** |
| Tasa de automatización | automatizados / diseñados | 16 / 16 = 100 % | 16 / 16 = 100 % |
| Pruebas automatizadas en verde | pasan / total | 11 / 18 | 20 / 20 |
| Defectos abiertos — crítica | | 1 | **0** |
| Defectos abiertos — alta | | 2 | **0** |
| Defectos abiertos — media | | 2 | **1** (DEF-06) |
| Defectos abiertos — baja | | 0 | 0 |
| Eficacia de detección de la suite | defectos hallados por casos guionados / defectos totales | | 5 / 6 = **83 %** |
| Densidad de defectos | defectos / KLOC (274 líneas de código ejecutable en `src/`) | | 6 / 0,274 ≈ **21,9 def/KLOC** |

## 2. Métricas técnicas verificables

Se pueden reproducir con `npm run coverage` y `npm run mutantes`.

| Métrica | Medición inicial (INC-01) | Final | Umbral (CA) | Evidencia |
|---|---|---|---|---|
| Cobertura de sentencias | 90,47 % | **100 %** | ≥ 90 % (CA-05) | `evidencias/04-cobertura-final.txt` |
| Cobertura de ramas | 81,01 % ✗ | **96,10 %** | ≥ 85 % (CA-05) | `evidencias/02-cobertura-inicial.txt`, `04-cobertura-final.txt` |
| Cobertura de funciones | 90,32 % | **100 %** | — | idem |
| Cobertura de líneas | 90,15 % | **100 %** | ≥ 90 % (CA-05) | idem |
| Puntuación de mutación | — | **16 / 16 = 100 %** | ≥ 80 % (CA-09) | `evidencias/05-mutacion.txt` |

Las 3 ramas no cubiertas son defensivas: el valor por defecto de `TAREAS_ARCHIVO` en `principal()`
(las pruebas siempre lo fijan para no tocar `data/`), `e.code ?? e.message` al leer y
`datos.ultimoId ?? 0` en archivos antiguos.

## 3. Evaluación de los criterios de aceptación

| Criterio | Umbral | Resultado | ¿Cumple? |
|---|---|---|---|
| CA-01 Operaciones básicas cubiertas | 100 % | Crear (CP-01), consultar (CP-02, CP-03), actualizar (CP-04), eliminar (CP-05): 4/4 | Sí |
| CA-02 Casos aprobados | ≥ 90 % | 100 % | Sí |
| CA-03 Tasa de ejecución | 100 % | 100 % | Sí |
| CA-04 Defectos críticos/altos abiertos | 0 | 0 | Sí |
| CA-05 Cobertura | Líneas ≥ 90 %, ramas ≥ 85 % | 100 % / 96,1 % | Sí (tras INC-01) |
| CA-06 Recuperación | 0 caídas y respaldo | CR-12, CR-13, CR-14 aprobados | Sí |
| CA-07 CI | Verde en `main` | GitHub Actions verde (Node 22.x y 24.x) | Sí |
| CA-08 Defectos medios abiertos | ≤ 1 con plan | 1 (DEF-06) con plan | Sí, en el límite |
| CA-09 Mutación | ≥ 80 % | 100 % | Sí |

## 4. Interpretación y limitaciones

- **El 100 % de casos aprobados es relativo a los casos diseñados.** Mide que el producto hace lo
  que el plan verificó, no que no tenga defectos: la sesión exploratoria encontró DEF-06 con la
  suite en verde.
- **El 62,5 % de la primera ejecución es una buena noticia para la suite**: los casos negativos, de
  límite y de recuperación fueron los que encontraron los 5 defectos; los 6 positivos pasaron desde
  el inicio. Una suite solo de "camino feliz" habría dado 100 % con un producto inaceptable.
- **Cobertura ≠ corrección.** La primera medición mostró además que la cobertura depende de *cómo*
  se ejecuta el código (procesos hijos no instrumentados, INC-01).
- **Mutación manual.** Los 16 mutantes los eligió el mismo autor de las pruebas, por lo que hay sesgo
  y el 100 % sobrestima la fuerza real de la suite; una herramienta automática (p. ej. Stryker)
  generaría más mutantes y menos sesgados.
- **Un único evaluador** (riesgo de proyecto P1): se mitigó fijando criterios antes de probar y
  guardando las salidas crudas, pero no hubo revisión independiente.
- **Ambiente**: solo Linux; el renombrado atómico y los permisos se comportan distinto en Windows.

## 5. Riesgos residuales

| ID | Riesgo residual | Prob. | Impacto | Nivel | Tratamiento propuesto |
|---|---|---|---|---|---|
| RR1 | DEF-06: tareas sin `id` válido en el archivo generan IDs `NaN`/`null` | Baja | Alto | **Medio** | Mejora 1 (validar cada elemento) |
| RR2 | Tras recuperar, la lista queda vacía: el usuario puede creer que perdió sus tareas o volver a cargarlas | Media | Medio | **Medio** | Aviso + respaldo ya implementados; mejora 3 (restaurar lo legible) |
| RR3 | Dos procesos escriben a la vez y uno pisa al otro (R6) | Baja | Medio | Bajo | Mejora 2 (bloqueo de archivo) |
| RR4 | Comportamiento no verificado en Windows/macOS | Media | Bajo | Bajo | Matriz de SO en CI |
| RR5 | Sesgo del evaluador único y de los mutantes elegidos a mano | Media | Bajo | Bajo | Revisión por pares, mutación automática |
