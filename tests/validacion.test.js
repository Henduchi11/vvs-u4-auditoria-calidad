import { existsSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DESCRIPCION_MAX, TITULO_MAX, validarDescripcion, validarTitulo } from '../src/validacion.js';
import { crearEntorno, nuevoGestor } from './ayudas.js';

let env;
beforeEach(() => (env = crearEntorno()));
afterEach(() => env.limpiar());

describe('RNF-01 Validación de entradas', () => {
  it('CN-07 rechaza títulos vacíos, solo espacios o que no son texto, sin guardar nada', () => {
    const gestor = nuevoGestor(env.archivo);
    for (const malo of ['', '   ', '\t\n', undefined, null, 42]) {
      expect(() => gestor.crear({ titulo: malo })).toThrow(expect.objectContaining({ codigo: 'VALIDACION' }));
    }
    expect(() => gestor.crear()).toThrow(/título es obligatorio/);
    expect(existsSync(env.archivo)).toBe(false);
    gestor.crear({ titulo: '  Con espacios  ' });
    expect(JSON.parse(readFileSync(env.archivo, 'utf8')).tareas[0].titulo).toBe('Con espacios');
  });

  it('CL-08 aplica los límites de longitud de título (1–100) y descripción (≤ 500)', () => {
    expect(TITULO_MAX).toBe(100);
    expect(DESCRIPCION_MAX).toBe(500);
    expect(validarTitulo('a')).toBe('a');
    expect(validarTitulo('a'.repeat(100))).toHaveLength(100);
    expect(() => validarTitulo('a'.repeat(101))).toThrow(/no puede superar 100/);
    expect(validarDescripcion('d'.repeat(500))).toHaveLength(500);
    expect(() => validarDescripcion('d'.repeat(501))).toThrow(/no puede superar 500/);
    expect(validarDescripcion(undefined)).toBe('');
    expect(() => validarDescripcion(7)).toThrow(/debe ser texto/);
  });
});
