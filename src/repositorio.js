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
    if (!existsSync(this.ruta)) return [];
    const datos = JSON.parse(readFileSync(this.ruta, 'utf8'));
    return datos.tareas;
  }

  guardar(tareas) {
    try {
      mkdirSync(dirname(this.ruta), { recursive: true });
      const tmp = `${this.ruta}.tmp`;
      writeFileSync(tmp, JSON.stringify({ tareas }, null, 2) + '\n', 'utf8');
      renameSync(tmp, this.ruta);
    } catch (e) {
      throw new ErrorPersistencia(`No se pudo guardar ${this.ruta}: ${e.message}`);
    }
  }
}
