/**
 * Análisis de mutación (métrica técnica complementaria, CA-09).
 * Cada mutante introduce un defecto pequeño y realista en src/. Si la suite
 * sigue en verde, el mutante "sobrevive": hay una condición que la cobertura
 * marca como ejecutada pero que ninguna aserción verifica.
 * Uso: npm run mutantes   (el archivo original se restaura siempre)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const MUTANTES = [
  { id: 'M01', archivo: 'src/validacion.js', desc: 'título: se quita trim() (reintroduce DEF-04)', de: "titulo.trim() : ''", a: "titulo : ''" },
  { id: 'M02', archivo: 'src/validacion.js', desc: 'título: > TITULO_MAX pasa a >= TITULO_MAX', de: 'limpio.length > TITULO_MAX', a: 'limpio.length >= TITULO_MAX' },
  { id: 'M03', archivo: 'src/validacion.js', desc: 'descripción: > DESCRIPCION_MAX pasa a >= DESCRIPCION_MAX', de: 'descripcion.length > DESCRIPCION_MAX', a: 'descripcion.length >= DESCRIPCION_MAX' },
  { id: 'M04', archivo: 'src/validacion.js', desc: 'prioridad por defecto media pasa a alta', de: "if (prioridad === undefined) return 'media';", a: "if (prioridad === undefined) return 'alta';" },
  { id: 'M05', archivo: 'src/validacion.js', desc: 'id: n < 1 pasa a n < 0 (acepta id 0)', de: 'n < 1', a: 'n < 0' },
  { id: 'M06', archivo: 'src/validacion.js', desc: 'id: se quita Number.isInteger (acepta 1.5)', de: '!Number.isInteger(n) || ', a: "typeof n !== 'number' || " },
  { id: 'M07', archivo: 'src/gestor.js', desc: 'crear: id = ultimoId + 1 pasa a tareas.length + 1 (reintroduce DEF-01)', de: 'id: ultimoId + 1', a: 'id: tareas.length + 1' },
  { id: 'M08', archivo: 'src/gestor.js', desc: 'eliminar: se omite el control de inexistente', de: 'if (restantes.length === tareas.length) throw new ErrorNoEncontrado(n);', a: '' },
  { id: 'M09', archivo: 'src/gestor.js', desc: 'actualizarEstado: no actualiza actualizadaEn', de: 'tarea.actualizadaEn = this.reloj().toISOString();', a: '' },
  { id: 'M10', archivo: 'src/gestor.js', desc: 'listar: el filtro usa !== en vez de ===', de: 't.estado === estado', a: 't.estado !== estado' },
  { id: 'M11', archivo: 'src/repositorio.js', desc: 'recuperar: borra el archivo en vez de respaldarlo', de: 'renameSync(this.ruta, respaldo);', a: "writeFileSync(this.ruta, '{\"tareas\":[]}');" },
  { id: 'M12', archivo: 'src/repositorio.js', desc: 'estructura: se omite Array.isArray(datos.tareas) (reintroduce DEF-03)', de: " || !Array.isArray(datos.tareas)", a: '' },
  { id: 'M13', archivo: 'src/repositorio.js', desc: 'ultimoId: se ignora el valor guardado', de: 'Math.max(datos.ultimoId ?? 0, mayor)', a: 'mayor' },
  { id: 'M14', archivo: 'src/repositorio.js', desc: 'escritura no atómica: se escribe directo y no se renombra el temporal', de: 'renameSync(tmp, this.ruta);', a: 'writeFileSync(this.ruta, readFileSync(tmp));' },
  { id: 'M15', archivo: 'src/cli.js', desc: 'error NO_ENCONTRADO devuelve código 1 en vez de 2', de: 'NO_ENCONTRADO: 2', a: 'NO_ENCONTRADO: 1' },
  { id: 'M16', archivo: 'src/cli.js', desc: 'los avisos de recuperación no se muestran', de: 'for (const aviso of avisos) consola.error', a: 'for (const aviso of []) consola.error' },
];

let sobreviven = 0;
const filas = [];
console.log('Mutante | Resultado | Descripción');
for (const m of MUTANTES) {
  const original = readFileSync(m.archivo, 'utf8');
  if (!original.includes(m.de)) throw new Error(`${m.id}: patrón no encontrado en ${m.archivo}`);
  try {
    writeFileSync(m.archivo, original.replace(m.de, m.a));
    const r = spawnSync('npx', ['vitest', 'run', '--reporter=dot'], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
    const vivo = r.status === 0;
    if (vivo) sobreviven++;
    const fallos = (r.stdout.match(/Tests\s+(\d+) failed/) || [])[1];
    const linea = `${m.id.padEnd(7)} | ${vivo ? 'SOBREVIVE' : 'MUERTO   '} | ${m.desc}${vivo ? '' : ` (${fallos} pruebas fallan)`}`;
    filas.push(linea);
    console.log(linea);
  } finally {
    writeFileSync(m.archivo, original);
  }
}
const total = MUTANTES.length;
console.log(`\nPuntuación de mutación: ${total - sobreviven}/${total} mutantes muertos (${(((total - sobreviven) / total) * 100).toFixed(1)} %)`);
