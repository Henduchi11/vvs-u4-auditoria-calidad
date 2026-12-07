# Gestor de tareas — Auditoría de calidad con ISO/IEC 25010 e ISO/IEC/IEEE 29119

Proyecto de la Unidad 4 de **Verificación y Validación de Software** (Universidad Politécnica
Salesiana, sede Cuenca). Se construye un gestor de tareas por línea de comandos en Node.js y se
audita su calidad para decidir si está listo para entregarse.

Autor: **Henry Geovanny Duchi**

## Requisitos

- Node.js **22.12 o superior** (probado con 22.x y 24.x)
- npm 10 o superior
- Sin base de datos ni servicios externos: los datos se guardan en un archivo JSON.

## Instalación y ejecución reproducible

```bash
git clone https://github.com/Henduchi11/vvs-u4-auditoria-calidad.git
cd vvs-u4-auditoria-calidad
npm ci                 # instala exactamente las versiones de package-lock.json
npm test               # ejecuta todos los casos automatizados
npm run coverage       # pruebas + cobertura (falla si baja de los umbrales de CA-05)
```

## Uso de la aplicación

```bash
npm start -- agregar "Preparar informe" --prioridad alta --descripcion "Unidad 4"
npm start -- agregar "Revisar pruebas"
npm start -- listar
npm start -- listar --estado pendiente
npm start -- estado 1 en_progreso
npm start -- ver 1
npm start -- eliminar 2
```

También se puede llamar directamente: `node bin/tareas.js listar`.

El archivo de datos por defecto es `data/tareas.json`. Para usar otro:
`TAREAS_ARCHIVO=/ruta/mis-tareas.json node bin/tareas.js listar`.

| Código de salida | Significado |
|---|---|
| 0 | Operación correcta |
| 1 | Entrada inválida o comando desconocido |
| 2 | La tarea no existe |
| 3 | Error de persistencia (no se pudo leer/escribir el archivo) |
| 4 | Error inesperado (se muestra el mensaje, nunca la traza de pila) |

## Estructura

```
src/
  errores.js       errores tipificados (VALIDACION, NO_ENCONTRADO, PERSISTENCIA)
  validacion.js    reglas de entrada (título, descripción, prioridad, estado, id)
  repositorio.js   lectura/escritura atómica del archivo JSON
  gestor.js        reglas de negocio: crear, listar, obtener, actualizar estado, eliminar
  cli.js           interfaz de línea de comandos, códigos de salida y principal()
  index.js         exportaciones públicas
bin/tareas.js      ejecutable (3 líneas: llama a principal())
tests/             casos de prueba automatizados (Vitest)
docs/              matriz de calidad, criterios, plan, casos, ejecución, defectos, métricas, dictamen
evidencias/        salidas reales de las ejecuciones
.github/workflows/ integración continua
```

## Documentación de la auditoría

| Documento | Contenido |
|---|---|
| [docs/01-contexto-y-matriz-calidad.md](docs/01-contexto-y-matriz-calidad.md) | Usuarios, funciones, riesgos, atributos ISO/IEC 25010 y matriz de trazabilidad |
| [docs/02-criterios-aceptacion.md](docs/02-criterios-aceptacion.md) | Criterios de aceptación fijados antes de probar y regla de dictamen |
| [docs/03-plan-pruebas.md](docs/03-plan-pruebas.md) | Plan de pruebas (ISO/IEC/IEEE 29119-3): objetivo, alcance, ambiente, riesgos, responsables, criterios |
| [docs/04-casos-prueba.md](docs/04-casos-prueba.md) | 16 casos (6 positivos, 6 negativos/límite, 3 de recuperación, 1 extremo a extremo) |
| [docs/05-registro-ejecucion.md](docs/05-registro-ejecucion.md) | Primera ejecución, re-ejecuciones y sesión exploratoria |
| [docs/06-defectos.md](docs/06-defectos.md) | DEF-01 a DEF-06 con severidad, causa, corrección y estado |
| [docs/07-metricas.md](docs/07-metricas.md) | Indicadores, cobertura, mutación, limitaciones y riesgos residuales |
| [docs/08-dictamen.md](docs/08-dictamen.md) | Dictamen y mejoras priorizadas |
| [evidencias/](evidencias/) | Salidas reales de cada ejecución |

## Resultados de la auditoría

| Indicador | Primera ejecución | Final |
|---|---|---|
| Casos aprobados | 10/16 (62,5 %) | **16/16 (100 %)** |
| Tasa de ejecución | 100 % | 100 % |
| Defectos abiertos (crítica / alta / media / baja) | 1 / 2 / 2 / 0 | **0 / 0 / 1 / 0** |
| Cobertura (sentencias / ramas) | 90,47 % / 81,01 % | **100 % / 96,1 %** |
| Mutación (`npm run mutantes`) | — | **16/16 (100 %)** |

**Dictamen: aceptable con condiciones** (ver [docs/08-dictamen.md](docs/08-dictamen.md)).

## Trazabilidad

Cada prueba de `tests/` empieza con el ID de su caso (`CP-01`, `CR-13`, …), así la salida de
`npm test` se cruza directamente con `docs/04-casos-prueba.md` y con la matriz de calidad.
