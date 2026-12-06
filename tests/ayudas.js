import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GestorTareas } from '../src/gestor.js';
import { RepositorioJSON } from '../src/repositorio.js';

/** Directorio temporal aislado por prueba: nunca se toca data/ del proyecto. */
export function crearEntorno() {
  const dir = mkdtempSync(join(tmpdir(), 'vvs-u4-'));
  const archivo = join(dir, 'tareas.json');
  return { dir, archivo, limpiar: () => rmSync(dir, { recursive: true, force: true }) };
}

/** Reloj controlado: cada llamada avanza un minuto desde una fecha fija. */
export function relojFijo(inicio = '2026-12-05T10:00:00.000Z') {
  let t = new Date(inicio).getTime();
  return () => {
    const d = new Date(t);
    t += 60_000;
    return d;
  };
}

export function nuevoGestor(archivo, reloj = relojFijo()) {
  return new GestorTareas(new RepositorioJSON(archivo), reloj);
}
