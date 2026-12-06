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
    /** Mensajes para el usuario cuando hubo que recuperar el archivo. */
    this.avisos = [];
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
    let texto;
    try {
      texto = readFileSync(this.ruta, 'utf8');
    } catch (e) {
      // DEF-05: errores del sistema (EISDIR, EACCES...) se tipifican.
      throw new ErrorPersistencia(`No se pudo leer ${this.ruta}: ${e.code ?? e.message}`);
    }
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {
      return this.recuperar('JSON inválido');
    }
    if (datos === null || typeof datos !== 'object' || !Array.isArray(datos.tareas)) {
      return this.recuperar('falta el arreglo "tareas"');
    }
    const mayor = datos.tareas.reduce((m, t) => Math.max(m, t.id), 0);
    return { tareas: datos.tareas, ultimoId: Math.max(datos.ultimoId ?? 0, mayor) };
  }

  /**
   * Recuperación (DEF-02, DEF-03): el archivo dañado no se borra; se renombra
   * a <archivo>.corrupto-<fecha> para que el usuario pueda revisarlo, y se
   * continúa con una lista vacía.
   */
  recuperar(motivo) {
    const respaldo = `${this.ruta}.corrupto-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    renameSync(this.ruta, respaldo);
    this.avisos.push(`Archivo de datos corrupto (${motivo}). Se respaldó en ${respaldo} y se continúa con una lista vacía.`);
    return { tareas: [], ultimoId: 0 };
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
