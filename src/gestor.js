import { ErrorNoEncontrado } from './errores.js';
import {
  validarDescripcion,
  validarEstado,
  validarId,
  validarPrioridad,
  validarTitulo,
} from './validacion.js';

/**
 * Reglas del negocio. No sabe nada de archivos ni de la terminal: recibe un
 * repositorio con leer()/guardar() y un reloj inyectable para las pruebas.
 */
export class GestorTareas {
  constructor(repositorio, reloj = () => new Date()) {
    this.repo = repositorio;
    this.reloj = reloj;
  }

  crear({ titulo, descripcion, prioridad } = {}) {
    const { tareas, ultimoId } = this.repo.leerEstado();
    const ahora = this.reloj().toISOString();
    const tarea = {
      id: ultimoId + 1,
      titulo: validarTitulo(titulo),
      descripcion: validarDescripcion(descripcion),
      prioridad: validarPrioridad(prioridad),
      estado: 'pendiente',
      creadaEn: ahora,
      actualizadaEn: ahora,
    };
    tareas.push(tarea);
    this.repo.guardar(tareas, tarea.id);
    return tarea;
  }

  listar({ estado } = {}) {
    const tareas = this.repo.leer();
    if (estado === undefined) return tareas;
    validarEstado(estado);
    return tareas.filter((t) => t.estado === estado);
  }

  obtener(id) {
    const n = validarId(id);
    const tarea = this.repo.leer().find((t) => t.id === n);
    if (!tarea) throw new ErrorNoEncontrado(n);
    return tarea;
  }

  actualizarEstado(id, estado) {
    const n = validarId(id);
    validarEstado(estado);
    const { tareas, ultimoId } = this.repo.leerEstado();
    const tarea = tareas.find((t) => t.id === n);
    if (!tarea) throw new ErrorNoEncontrado(n);
    tarea.estado = estado;
    tarea.actualizadaEn = this.reloj().toISOString();
    this.repo.guardar(tareas, ultimoId);
    return tarea;
  }

  eliminar(id) {
    const n = validarId(id);
    const { tareas, ultimoId } = this.repo.leerEstado();
    const restantes = tareas.filter((t) => t.id !== n);
    if (restantes.length === tareas.length) throw new ErrorNoEncontrado(n);
    this.repo.guardar(restantes, ultimoId);
    return n;
  }
}
