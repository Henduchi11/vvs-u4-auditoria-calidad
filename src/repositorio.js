import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { ErrorPersistencia } from './errores.js';

/**
 * Persistencia en un archivo JSON con la forma { "tareas": [...] }.
 * La escritura es atómica: se escribe en un temporal y luego se renombra,
 * así un corte a mitad de escritura no deja el archivo a medias.
 */
export class RepositorioJSON {
  constructor(ruta) {
    if (!ruta) throw new ErrorPersistencia('Debe indicar la ruta del archivo de datos');
    this.ruta = ruta;
  }

  leer() {
    return this.leerEstado().tareas;
  }

  /**
   * Devuelve las tareas y el último ID asignado. `ultimoId` nunca disminuye,
   * así un ID eliminado no se vuelve a usar (DEF-01). Para archivos antiguos
   * sin `ultimoId` se toma el mayor ID existente.
   */
  leerEstado() {
    if (!existsSync(this.ruta)) return { tareas: [], ultimoId: 0 };
    const datos = JSON.parse(readFileSync(this.ruta, 'utf8'));
    const mayor = datos.tareas.reduce((m, t) => Math.max(m, t.id), 0);
    return { tareas: datos.tareas, ultimoId: Math.max(datos.ultimoId ?? 0, mayor) };
  }

  guardar(tareas, ultimoId = tareas.reduce((m, t) => Math.max(m, t.id), 0)) {
    try {
      mkdirSync(dirname(this.ruta), { recursive: true });
      const tmp = `${this.ruta}.tmp`;
      writeFileSync(tmp, JSON.stringify({ ultimoId, tareas }, null, 2) + '\n', 'utf8');
      renameSync(tmp, this.ruta);
    } catch (e) {
      throw new ErrorPersistencia(`No se pudo guardar ${this.ruta}: ${e.message}`);
    }
  }
}
