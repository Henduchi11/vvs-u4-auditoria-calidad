import { ErrorValidacion } from './errores.js';

export const ESTADOS = Object.freeze(['pendiente', 'en_progreso', 'completada']);
export const PRIORIDADES = Object.freeze(['baja', 'media', 'alta']);
export const TITULO_MAX = 100;
export const DESCRIPCION_MAX = 500;

export function validarTitulo(titulo) {
  // DEF-04: se recorta antes de validar; un título de solo espacios es vacío.
  const limpio = typeof titulo === 'string' ? titulo.trim() : '';
  if (limpio.length === 0) {
    throw new ErrorValidacion('El título es obligatorio');
  }
  if (limpio.length > TITULO_MAX) {
    throw new ErrorValidacion(`El título no puede superar ${TITULO_MAX} caracteres`);
  }
  return limpio;
}

export function validarDescripcion(descripcion) {
  if (descripcion === undefined || descripcion === null) return '';
  if (typeof descripcion !== 'string') {
    throw new ErrorValidacion('La descripción debe ser texto');
  }
  if (descripcion.length > DESCRIPCION_MAX) {
    throw new ErrorValidacion(`La descripción no puede superar ${DESCRIPCION_MAX} caracteres`);
  }
  return descripcion.trim();
}

export function validarPrioridad(prioridad) {
  if (prioridad === undefined) return 'media';
  if (!PRIORIDADES.includes(prioridad)) {
    throw new ErrorValidacion(`Prioridad inválida: "${prioridad}". Use: ${PRIORIDADES.join(', ')}`);
  }
  return prioridad;
}

export function validarEstado(estado) {
  if (!ESTADOS.includes(estado)) {
    throw new ErrorValidacion(`Estado inválido: "${estado}". Use: ${ESTADOS.join(', ')}`);
  }
  return estado;
}

/** Acepta números o texto numérico (lo que llega desde la CLI). */
export function validarId(id) {
  const n = typeof id === 'string' && /^\d+$/.test(id.trim()) ? Number(id) : id;
  if (!Number.isInteger(n) || n < 1) {
    throw new ErrorValidacion(`ID inválido: "${id}". Debe ser un entero positivo`);
  }
  return n;
}
