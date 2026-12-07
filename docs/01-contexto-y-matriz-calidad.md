# Fase A — Contexto, usuarios, funciones, riesgos y matriz de calidad

Producto evaluado: **gestor de tareas por línea de comandos** escrito en JavaScript (Node.js ≥ 22),
con persistencia en un archivo JSON local. Pregunta de la auditoría: *¿el producto está listo para
entregarse al equipo?*

Modelo de calidad usado: **ISO/IEC 25010:2023** (modelo de calidad de producto).

## 1. Usuarios

| Usuario | Descripción | Qué espera del producto |
|---|---|---|
| U1 · Integrante del equipo | Registra y actualiza sus tareas desde la terminal. | Operaciones rápidas, mensajes claros cuando se equivoca. |
| U2 · Coordinador | Revisa qué está pendiente, en progreso o completado. | Listados confiables y filtrados por estado. |
| U3 · Mantenedor | Corrige y amplía el código. | Módulos separados, pruebas automáticas, CI. |

## 2. Funciones

| ID | Función | Descripción |
|---|---|---|
| RF-01 | Crear tarea | Título obligatorio (1–100 caracteres), descripción opcional (≤ 500), prioridad `baja`/`media`/`alta` (por defecto `media`). Estado inicial `pendiente`. |
| RF-02 | Consultar | Listar todas, filtrar por estado y ver una tarea por su ID. |
| RF-03 | Actualizar estado | Cambiar a `pendiente`, `en_progreso` o `completada`; registra `actualizadaEn`. |
| RF-04 | Eliminar | Borrar una tarea por ID. |
| RF-05 | Persistencia | Las tareas sobreviven entre ejecuciones (archivo JSON). |
| RNF-01 | Validación de entradas | Rechazar títulos vacíos o largos, estados/prioridades/IDs inválidos. |
| RNF-02 | Manejo de errores | Errores tipificados con código; la CLI muestra un mensaje claro, sin traza, y devuelve un código de salida distinto de 0. |
| RNF-03 | Recuperabilidad | Si el archivo no existe o está corrupto, el programa no se cae y no destruye el original. |
| RNF-04 | Integridad | IDs únicos e irrepetibles; escritura atómica del archivo. |
| RNF-05 | Mantenibilidad | Módulos con responsabilidad única y pruebas automatizadas con cobertura medida. |

## 3. Riesgos del producto

| ID | Riesgo | Prob. | Impacto | Nivel | Tratamiento |
|---|---|---|---|---|---|
| R1 | Archivo JSON corrupto o editado a mano deja la aplicación inutilizable. | Media | Alto | **Alto** | Casos de recuperación (CR). |
| R2 | IDs repetidos hacen que una operación afecte a la tarea equivocada. | Media | Alto | **Alto** | Caso de integridad tras eliminar. |
| R3 | Entradas inválidas (título vacío, estado mal escrito) se guardan sin aviso. | Alta | Medio | **Alto** | Casos negativos y de límite. |
| R4 | Errores internos se muestran como traza de pila (fuga de detalles, mala experiencia). | Media | Medio | Medio | Caso extremo a extremo de la CLI. |
| R5 | Cambios futuros rompen funciones existentes sin que nadie lo note. | Media | Medio | Medio | Pruebas automáticas + CI + cobertura. |
| R6 | Dos procesos escriben a la vez y se pierde una actualización. | Baja | Medio | Bajo | Fuera de alcance; se documenta como riesgo residual. |

## 4. Atributos de ISO/IEC 25010 seleccionados

| Característica | Subcaracterística | Por qué es pertinente |
|---|---|---|
| Adecuación funcional | Completitud y corrección funcional | Es lo mínimo para entregar: las cuatro operaciones deben existir y dar el resultado correcto. |
| Fiabilidad | Recuperabilidad y tolerancia a fallos | El dato vive en un archivo que puede faltar o dañarse (R1). |
| Seguridad | Integridad | Un ID repetido o un archivo a medio escribir altera datos sin autorización del usuario (R2). |
| Capacidad de interacción | Protección frente a errores del usuario | La entrada viene de la terminal, donde los errores de tipeo son frecuentes (R3, R4). |
| Mantenibilidad | Modularidad y capacidad de ser probado | El equipo seguirá modificando el producto (R5). |

## 5. Matriz de calidad y trazabilidad

Necesidad → atributo → requisito → métrica/criterio → método de prueba → evidencia → decisión.
Las columnas *Evidencia* y *Decisión* se completaron después de la re-ejecución final (Fases C–E).

| # | Necesidad (usuario) | Atributo ISO/IEC 25010 | Requisito | Métrica / criterio | Método de prueba | Evidencia | Decisión |
|---|---|---|---|---|---|---|---|
| M1 | Registrar tareas (U1) | Adecuación funcional · completitud | RF-01 | 100 % de operaciones CRUD con ≥ 1 caso aprobado | Caso positivo automatizado | CP-01 aprobado; CN-07 y CL-08 aprobados tras DEF-04 | Cumple |
| M2 | Ver pendientes por estado (U2) | Adecuación funcional · corrección | RF-02 | Filtro devuelve exactamente las tareas del estado | Caso positivo automatizado | CP-02, CP-03 y CN-10 aprobados | Cumple |
| M3 | Avanzar el trabajo (U1) | Adecuación funcional · corrección | RF-03 | Estado y `actualizadaEn` cambian; estados inválidos rechazados | Positivo + negativo | CP-04 y CN-09 aprobados | Cumple |
| M4 | Quitar tareas (U1) | Adecuación funcional · completitud | RF-04 | La tarea desaparece y las demás no cambian | Caso positivo automatizado | CP-05 aprobado; CL-11 aprobado tras DEF-01 | Cumple |
| M5 | No perder el trabajo (U1, U2) | Fiabilidad · recuperabilidad | RF-05, RNF-03 | Datos idénticos tras reiniciar; ante archivo ausente/corrupto: 0 caídas y respaldo del original | Casos de recuperación | CP-06, CR-12 aprobados; CR-13, CR-14 tras DEF-02/03 | Cumple; riesgo residual RR2 |
| M6 | Que cada operación afecte solo a su tarea (U2) | Seguridad · integridad | RNF-04 | 0 IDs repetidos tras crear/eliminar; sin archivos parciales | Caso de integridad / límite | CL-11 tras DEF-01; mutantes M07, M13, M14 muertos; DEF-06 abierto | **Cumple con condición** (DEF-06) |
| M7 | Saber qué hice mal (U1) | Capacidad de interacción · protección frente a errores | RNF-01, RNF-02 | 100 % de entradas inválidas rechazadas con código de error; 0 trazas de pila en la CLI | Negativos, límite y extremo a extremo | CN-07…CN-10, CE-15, CN-16 aprobados tras DEF-04/05 | Cumple |
| M8 | Cambiar el código con confianza (U3) | Mantenibilidad · capacidad de ser probado | RNF-05 | Cobertura de líneas ≥ 90 % y ramas ≥ 85 %; CI en verde | Medición con Vitest + v8, GitHub Actions | Líneas 100 %, ramas 96,1 %, mutación 16/16, CI verde | Cumple (tras INC-01) |

