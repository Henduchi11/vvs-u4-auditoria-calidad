import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RepositorioJSON } from '../src/repositorio.js';
import { crearEntorno, nuevoGestor } from './ayudas.js';

let env;
beforeEach(() => (env = crearEntorno()));
afterEach(() => env.limpiar());

const respaldos = (dir) => readdirSync(dir).filter((f) => f.includes('.corrupto-'));

describe('RF-05 Persistencia', () => {
  it('CP-06 los datos sobreviven a un reinicio (instancia nueva sobre el mismo archivo)', () => {
    const g1 = nuevoGestor(env.archivo);
    g1.crear({ titulo: 'Persistente', prioridad: 'baja' });
    g1.crear({ titulo: 'Otra' });
    g1.actualizarEstado(2, 'completada');
    const g2 = nuevoGestor(env.archivo);
    expect(g2.listar()).toEqual(g1.listar());
    expect(g2.obtener(2).estado).toBe('completada');
    expect(existsSync(`${env.archivo}.tmp`)).toBe(false);
  });
});

describe('RNF-03 Recuperabilidad', () => {
  it('CR-12 si el archivo y la carpeta no existen, arranca vacío y los crea al guardar', () => {
    const archivo = join(env.dir, 'sub', 'carpeta', 'tareas.json');
    const gestor = nuevoGestor(archivo);
    expect(gestor.listar()).toEqual([]);
    gestor.crear({ titulo: 'Primera' });
    expect(JSON.parse(readFileSync(archivo, 'utf8')).tareas).toHaveLength(1);
  });

  it('CR-13 ante JSON corrupto no se cae, respalda el original, avisa y permite seguir', () => {
    const contenido = '{"tareas": [ {"id": 1, "titulo": "a medias"';
    writeFileSync(env.archivo, contenido);
    const repo = new RepositorioJSON(env.archivo);
    let tareas;
    expect(() => (tareas = repo.leer())).not.toThrow();
    expect(tareas).toEqual([]);
    const [respaldo] = respaldos(env.dir);
    expect(respaldo).toBeDefined();
    expect(readFileSync(join(env.dir, respaldo), 'utf8')).toBe(contenido);
    expect(repo.avisos.join(' ')).toMatch(/corrupto/i);
    const gestor = nuevoGestor(env.archivo);
    gestor.crear({ titulo: 'Después de recuperar' });
    expect(gestor.listar()).toHaveLength(1);
  });

  it('CR-14 ante JSON válido con estructura incorrecta se comporta igual que CR-13', () => {
    for (const contenido of ['[]', '{}', '{"tareas": 5}', 'null']) {
      const archivo = join(env.dir, `caso-${respaldos(env.dir).length}.json`);
      writeFileSync(archivo, contenido);
      const gestor = nuevoGestor(archivo);
      expect(() => gestor.listar()).not.toThrow();
      expect(gestor.listar()).toEqual([]);
      expect(gestor.crear({ titulo: 'Ok' }).id).toBe(1);
    }
    expect(respaldos(env.dir)).toHaveLength(4);
  });
});

describe('RNF-02 Errores de persistencia', () => {
  it('CN-16 si la ruta no se puede leer ni escribir lanza PERSISTENCIA con mensaje claro', () => {
    mkdirSync(env.archivo); // un directorio ocupa el lugar del archivo
    const gestor = nuevoGestor(env.archivo);
    expect(() => gestor.listar()).toThrow(expect.objectContaining({ codigo: 'PERSISTENCIA' }));
    expect(() => gestor.crear({ titulo: 'X' })).toThrow(expect.objectContaining({ codigo: 'PERSISTENCIA' }));
    expect(() => new RepositorioJSON()).toThrow(expect.objectContaining({ codigo: 'PERSISTENCIA' }));
    const repo = new RepositorioJSON(join(env.archivo, 'dentro.json'));
    writeFileSync(join(env.dir, 'bloqueo'), 'x');
    const enArchivo = new RepositorioJSON(join(env.dir, 'bloqueo', 'tareas.json'));
    expect(() => enArchivo.guardar([])).toThrow(/No se pudo guardar/);
    expect(repo.leer()).toEqual([]);
  });
});
