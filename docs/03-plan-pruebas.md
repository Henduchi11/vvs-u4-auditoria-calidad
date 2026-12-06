# Fase C — Plan de pruebas (estructura ISO/IEC/IEEE 29119-3)

| Campo | Valor |
|---|---|
| Identificador | PP-VVS-U4-01 |
| Versión | 1.0 (5 de diciembre de 2026) |
| Producto | Gestor de tareas CLI, versión 1.0.0 (`src/`) |
| Autor | Henry Geovanny Duchi |

## 1. Objetivo

Obtener evidencia objetiva y reproducible para decidir si el gestor de tareas cumple los criterios
de aceptación CA-01 a CA-09 (`docs/02-criterios-aceptacion.md`) y emitir un dictamen de entrega.

## 2. Alcance

**Incluido**

- Las cinco funciones RF-01 a RF-05 y los requisitos RNF-01 a RNF-05.
- Módulos `validacion.js`, `repositorio.js`, `gestor.js`, `cli.js` y `errores.js`.
- Pruebas de recuperación ante archivo de datos ausente, corrupto o con estructura inválida.
- Prueba extremo a extremo de la CLI ejecutada como proceso real.

**Excluido (y por qué)**

- Concurrencia entre procesos (R6): el producto es de un solo usuario; se documenta como riesgo residual.
- Rendimiento con miles de tareas: no hay requisito de volumen.
- Seguridad de acceso (autenticación, cifrado): el archivo es local y no se exige.
- Compatibilidad con Windows/macOS: el CI usa Ubuntu; se anota como limitación.

## 3. Elementos y base de prueba

Base de prueba: funciones y requisitos de `docs/01-contexto-y-matriz-calidad.md` y criterios de
`docs/02-criterios-aceptacion.md`. Diseño de casos: `docs/04-casos-prueba.md`.

## 4. Riesgos

| Tipo | ID | Riesgo | Respuesta en el plan |
|---|---|---|---|
| Producto | R1 | Archivo corrupto deja la app inutilizable | CR-12, CR-13, CR-14 (prioridad 1) |
| Producto | R2 | IDs repetidos | CL-11 (prioridad 1) |
| Producto | R3 | Entradas inválidas aceptadas | CN-07, CL-08, CN-09, CN-10 (prioridad 1) |
| Producto | R4 | Trazas de pila visibles | CE-15, CN-16 (prioridad 2) |
| Producto | R5 | Regresiones | Suite completa en CI con cobertura (prioridad 2) |
| Proyecto | P1 | Un solo responsable ejecuta y evalúa (sesgo de confirmación) | Criterios fijados antes de probar y evidencias crudas en `evidencias/` |
| Proyecto | P2 | Diferencias entre la máquina local y el CI | `npm ci` con `package-lock.json` y matriz Node 22/24 |

## 5. Estrategia y técnicas

- **Pruebas basadas en riesgo**: los riesgos altos (R1–R3) se prueban primero y con más casos.
- **Partición de equivalencia** para estados, prioridades e IDs (válidos / inválidos).
- **Análisis de valores límite** para la longitud del título (0, 1, 100, 101) y la descripción (500, 501).
- **Pruebas de recuperación** (fiabilidad) inyectando archivos ausentes, corruptos o mal formados.
- **Prueba extremo a extremo** de la CLI con `child_process` para verificar códigos de salida y mensajes.
- **Métrica técnica**: cobertura de sentencias/ramas con Vitest + v8 y análisis de mutación como verificación de la fuerza de las aserciones.
- Nivel: pruebas de componente (unidad) e integración (gestor + repositorio + archivo real en un directorio temporal).

## 6. Ambiente

| Elemento | Local | Integración continua |
|---|---|---|
| Sistema operativo | Linux (Ubuntu) | `ubuntu-latest` (GitHub Actions) |
| Node.js | 24.x | 22.x y 24.x (matriz) |
| Marco de pruebas | Vitest 5 + @vitest/coverage-v8 | igual |
| Datos | Directorio temporal por prueba (`os.tmpdir()`), nunca `data/` real | igual |
| Reloj | Inyectado (fecha fija) para resultados deterministas | igual |

## 7. Responsables

| Rol (ISO/IEC/IEEE 29119-2) | Responsable |
|---|---|
| Gestor de pruebas (plan, criterios, dictamen) | Henry Geovanny Duchi |
| Diseñador y ejecutor de pruebas | Henry Geovanny Duchi |
| Desarrollador (corrección de defectos) | Henry Geovanny Duchi |
| Revisor externo del dictamen | Docente de la asignatura |

## 8. Criterios

| Criterio | Definición |
|---|---|
| Entrada | Código de la Fase B en `main`, criterios de aceptación versionados, ambiente con `npm ci` sin errores. |
| Suspensión | Un defecto crítico que impida ejecutar más de la mitad de los casos. |
| Reanudación | Defecto corregido y verificado con su caso de prueba. |
| Salida | 100 % de los casos ejecutados, defectos registrados con severidad, defectos críticos/altos corregidos y re-ejecutados, métricas calculadas. |
| Aceptación del producto | Regla de dictamen de `docs/02-criterios-aceptacion.md`. |

## 9. Entregables

Casos (`docs/04-casos-prueba.md`), registro de ejecución (`docs/05-registro-ejecucion.md`),
defectos (`docs/06-defectos.md`), métricas (`docs/07-metricas.md`), dictamen (`docs/08-dictamen.md`)
y salidas crudas en `evidencias/`.
