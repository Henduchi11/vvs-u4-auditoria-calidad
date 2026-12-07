# Fase E — Dictamen de validación

**Producto:** gestor de tareas CLI 1.0.0 · **Fecha:** 6 de diciembre de 2026 ·
**Evaluador:** Henry Geovanny Duchi · **Base:** ISO/IEC 25010:2023 (modelo de calidad) e
ISO/IEC/IEEE 29119-2/-3 (proceso y documentación de pruebas).

## Dictamen: **ACEPTABLE CON CONDICIONES**

## Sustento

1. **Se cumplen los 7 criterios obligatorios** (CA-01 a CA-07): 4/4 operaciones básicas verificadas,
   16/16 casos aprobados, 100 % de ejecución, 0 defectos críticos o altos abiertos, cobertura de
   líneas 100 % y de ramas 96,1 %, recuperación verificada ante archivo ausente, corrupto o mal
   formado, y CI en verde (`docs/07-metricas.md`).
2. **Los defectos graves se encontraron y se cerraron con evidencia**: DEF-02 (crítico) y DEF-01,
   DEF-03 (altos) fallaron en la primera ejecución y pasaron en la re-ejecución; el historial de git
   muestra el caso fallando, el commit de corrección y la re-ejecución (`docs/06-defectos.md`).
3. **No es "aceptable" sin más** porque, según la regla fijada antes de probar, eso exige riesgos
   residuales bajos, y quedan dos medios: RR1 (DEF-06 abierto, que viola la integridad de los IDs) y
   RR2 (tras una recuperación el usuario ve la lista vacía). CA-08 se cumple, pero en el límite.
4. **No "requiere correcciones"** porque ningún criterio obligatorio falla y DEF-06 solo aparece si el
   archivo se edita fuera de la aplicación.

## Condiciones de entrega

- C1. Corregir DEF-06 (mejora 1) y añadir su caso de prueba antes de habilitar la importación de
  archivos o la edición manual de datos.
- C2. Documentar en el README cómo recuperar tareas desde el archivo `*.corrupto-*` hasta que exista
  la mejora 3.

## Mejoras priorizadas

| Prioridad | Mejora | Atributo / riesgo | Verificación propuesta |
|---|---|---|---|
| 1 (alta) | Validar **cada** tarea al leer (id entero positivo y único, estado y prioridad válidos); los elementos inválidos se separan al respaldo con aviso. Cierra DEF-06. | Seguridad · integridad (RR1) | Nuevo caso CR-17 con tareas sin id, id de texto e id repetido; mutante que elimine la validación. |
| 2 (media) | Bloqueo de archivo (archivo `.lock` con reintentos) o control de versión optimista para escrituras concurrentes. | Fiabilidad · tolerancia a fallos (RR3) | Prueba de integración con dos procesos que crean 100 tareas en paralelo: 200 tareas y 200 IDs únicos. |
| 3 (media) | Comando `restaurar` que recupere las tareas legibles del respaldo y ampliar la verificación: matriz Windows/macOS en CI y mutación automática con Stryker. | Fiabilidad · recuperabilidad (RR2), RR4, RR5 | Caso de recuperación parcial; puntuación de mutación automática ≥ 80 %. |
