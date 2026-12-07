import { resolve } from 'node:path';
import { ErrorTareas } from './errores.js';
import { GestorTareas } from './gestor.js';
import { RepositorioJSON } from './repositorio.js';

export const CODIGOS_SALIDA = Object.freeze({
  OK: 0,
  VALIDACION: 1,
  NO_ENCONTRADO: 2,
  PERSISTENCIA: 3,
  INESPERADO: 4,
});

const AYUDA = `Uso: tareas <comando> [argumentos]

Comandos:
  agregar <título> [--descripcion <texto>] [--prioridad baja|media|alta]
  listar [--estado pendiente|en_progreso|completada]
  ver <id>
  estado <id> <pendiente|en_progreso|completada>
  eliminar <id>
  ayuda

Archivo de datos: variable TAREAS_ARCHIVO (por defecto ./data/tareas.json)`;

/** Separa argumentos posicionales y opciones --clave valor. */
export function separarArgumentos(args) {
  const posicionales = [];
  const opciones = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      opciones[args[i].slice(2)] = args[i + 1];
      i++;
    } else {
      posicionales.push(args[i]);
    }
  }
  return { posicionales, opciones };
}

function formatear(t) {
  return `#${t.id} [${t.estado}] (${t.prioridad}) ${t.titulo}`;
}

/**
 * Ejecuta un comando y devuelve { codigo, salida } sin tocar process,
 * para poder probarla directamente.
 */
export function ejecutar(args, { archivo, reloj } = {}) {
  const repo = new RepositorioJSON(archivo);
  const gestor = new GestorTareas(repo, reloj);
  const [comando, ...resto] = args;
  const { posicionales, opciones } = separarArgumentos(resto);
  const resultado = ejecutarComando(gestor, comando, posicionales, opciones);
  return repo.avisos.length ? { ...resultado, avisos: repo.avisos } : resultado;
}

function ejecutarComando(gestor, comando, posicionales, opciones) {
  try {
    switch (comando) {
      case 'agregar': {
        const t = gestor.crear({
          titulo: posicionales.join(' '),
          descripcion: opciones.descripcion,
          prioridad: opciones.prioridad,
        });
        return { codigo: 0, salida: `Tarea creada: ${formatear(t)}` };
      }
      case 'listar': {
        const tareas = gestor.listar({ estado: opciones.estado });
        return { codigo: 0, salida: tareas.length ? tareas.map(formatear).join('\n') : 'No hay tareas.' };
      }
      case 'ver': {
        const t = gestor.obtener(posicionales[0]);
        return { codigo: 0, salida: JSON.stringify(t, null, 2) };
      }
      case 'estado': {
        const t = gestor.actualizarEstado(posicionales[0], posicionales[1]);
        return { codigo: 0, salida: `Estado actualizado: ${formatear(t)}` };
      }
      case 'eliminar': {
        const id = gestor.eliminar(posicionales[0]);
        return { codigo: 0, salida: `Tarea #${id} eliminada.` };
      }
      case undefined:
      case 'ayuda':
        return { codigo: 0, salida: AYUDA };
      default:
        return { codigo: 1, salida: `Comando desconocido: "${comando}"\n\n${AYUDA}` };
    }
  } catch (e) {
    if (e instanceof ErrorTareas) {
      return { codigo: CODIGOS_SALIDA[e.codigo], salida: `Error: ${e.message}` };
    }
    // Último recurso: nunca mostrar una traza de pila al usuario (RNF-02).
    return { codigo: CODIGOS_SALIDA.INESPERADO, salida: `Error inesperado: ${e.message}` };
  }
}

/**
 * Punto de entrada del programa: lee TAREAS_ARCHIVO, ejecuta y escribe en
 * stdout/stderr. Devuelve el código de salida. Se separa de bin/tareas.js
 * para poder probarlo en el mismo proceso (la cobertura v8 no mide procesos hijos).
 */
export function principal(argv, { env = process.env, consola = console } = {}) {
  const archivo = resolve(env.TAREAS_ARCHIVO ?? 'data/tareas.json');
  const { codigo, salida, avisos = [] } = ejecutar(argv, { archivo });
  for (const aviso of avisos) consola.error(`Aviso: ${aviso}`);
  if (codigo === 0) consola.log(salida);
  else consola.error(salida);
  return codigo;
}
