import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GestorTareas } from '../src/gestor.js';
import { RepositorioJSON } from '../src/repositorio.js';
import { crearEntorno, nuevoGestor } from './ayudas.js';

let env;
let gestor;
beforeEach(() => {
  env = crearEntorno();
  gestor = nuevoGestor(env.archivo);
});
afterEach(() => env.limpiar());

describe('RF-01 Crear tarea', () => {
  it('CP-01 crea una tarea válida en estado pendiente con fechas y prioridad', () => {
    const t = gestor.crear({ titulo: 'Preparar informe', prioridad: 'alta', descripcion: '  Unidad 4 ' });
    expect(t).toMatchObject({
      id: 1,
      titulo: 'Preparar informe',
      descripcion: 'Unidad 4',
      prioridad: 'alta',
      estado: 'pendiente',
      creadaEn: '2026-12-05T10:00:00.000Z',
      actualizadaEn: '2026-12-05T10:00:00.000Z',
    });
    const t2 = gestor.crear({ titulo: 'Revisar pruebas' });
    expect(t2.prioridad).toBe('media');
    expect(t2.descripcion).toBe('');
    expect(t2.id).toBe(2);
    // Sin reloj inyectado se usa la fecha actual del sistema.
    const real = new GestorTareas(new RepositorioJSON(env.archivo)).crear({ titulo: 'Reloj real' });
    expect(Date.parse(real.creadaEn)).toBeGreaterThan(Date.parse('2026-01-01'));
  });
});

describe('RF-02 Consultar', () => {
  it('CP-02 lista todas las tareas y filtra por estado', () => {
    gestor.crear({ titulo: 'A' });
    gestor.crear({ titulo: 'B' });
    gestor.crear({ titulo: 'C' });
    gestor.actualizarEstado(2, 'completada');
    gestor.actualizarEstado(3, 'en_progreso');
    expect(gestor.listar().map((t) => t.titulo)).toEqual(['A', 'B', 'C']);
    expect(gestor.listar({ estado: 'completada' }).map((t) => t.titulo)).toEqual(['B']);
    expect(gestor.listar({ estado: 'en_progreso' }).map((t) => t.titulo)).toEqual(['C']);
    expect(gestor.listar({ estado: 'pendiente' }).map((t) => t.titulo)).toEqual(['A']);
  });

  it('CP-03 obtiene una tarea por id numérico o texto numérico (entrada de la CLI)', () => {
    const creada = gestor.crear({ titulo: 'Leer norma 29119' });
    expect(gestor.obtener(1)).toEqual(creada);
    expect(gestor.obtener('1')).toEqual(creada);
  });
});

describe('RF-03 Actualizar estado', () => {
  it('CP-04 cambia el estado y registra actualizadaEn sin alterar creadaEn', () => {
    const t = gestor.crear({ titulo: 'Implementar CLI' });
    const p = gestor.actualizarEstado(t.id, 'en_progreso');
    expect(p.estado).toBe('en_progreso');
    const c = gestor.actualizarEstado(t.id, 'completada');
    expect(c.estado).toBe('completada');
    expect(c.creadaEn).toBe(t.creadaEn);
    expect(c.actualizadaEn > p.actualizadaEn).toBe(true);
    expect(gestor.obtener(t.id).estado).toBe('completada');
  });

  it('CN-09 rechaza estados y prioridades inválidos sin modificar la tarea', () => {
    const t = gestor.crear({ titulo: 'Tarea' });
    expect(() => gestor.actualizarEstado(t.id, 'hecho')).toThrow(expect.objectContaining({ codigo: 'VALIDACION' }));
    expect(() => gestor.actualizarEstado(t.id, undefined)).toThrow(expect.objectContaining({ codigo: 'VALIDACION' }));
    expect(() => gestor.listar({ estado: 'terminada' })).toThrow(expect.objectContaining({ codigo: 'VALIDACION' }));
    expect(() => gestor.crear({ titulo: 'X', prioridad: 'urgente' })).toThrow(/Prioridad inválida/);
    expect(gestor.obtener(t.id).estado).toBe('pendiente');
    expect(gestor.listar()).toHaveLength(1);
  });
});

describe('RF-04 Eliminar', () => {
  it('CP-05 elimina solo la tarea indicada', () => {
    gestor.crear({ titulo: 'Borrar' });
    gestor.crear({ titulo: 'Conservar' });
    expect(gestor.eliminar('1')).toBe(1);
    expect(gestor.listar()).toEqual([expect.objectContaining({ id: 2, titulo: 'Conservar' })]);
  });

  it('CN-10 distingue id inexistente (NO_ENCONTRADO) de id mal formado (VALIDACION)', () => {
    gestor.crear({ titulo: 'Única' });
    for (const op of [(id) => gestor.obtener(id), (id) => gestor.eliminar(id), (id) => gestor.actualizarEstado(id, 'completada')]) {
      expect(() => op(99)).toThrow(expect.objectContaining({ codigo: 'NO_ENCONTRADO', id: 99 }));
      for (const malo of [0, -1, 'abc', 1.5, '', null, '1a']) {
        expect(() => op(malo)).toThrow(expect.objectContaining({ codigo: 'VALIDACION' }));
      }
    }
    expect(gestor.listar()).toHaveLength(1);
  });
});

describe('RNF-04 Integridad', () => {
  it('CL-11 no repite IDs después de eliminar y eliminar borra exactamente una tarea', () => {
    gestor.crear({ titulo: 'Uno' });
    gestor.crear({ titulo: 'Dos' });
    gestor.crear({ titulo: 'Tres' });
    gestor.eliminar(1);
    const nueva = gestor.crear({ titulo: 'Cuatro' });
    const ids = gestor.listar().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain(1);
    expect(nueva.id).toBe(4);
    gestor.eliminar(3);
    expect(gestor.listar().map((t) => t.titulo)).toEqual(['Dos', 'Cuatro']);
    const enDisco = JSON.parse(readFileSync(env.archivo, 'utf8')).tareas;
    expect(enDisco.map((t) => t.titulo)).toEqual(['Dos', 'Cuatro']);
    // Regresión DEF-01: eliminar la tarea con el ID más alto tampoco permite reutilizarlo.
    gestor.eliminar(4);
    expect(gestor.crear({ titulo: 'Cinco' }).id).toBe(5);
  });
});
