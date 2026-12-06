import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CODIGOS_SALIDA, ejecutar, separarArgumentos } from '../src/cli.js';
import { crearEntorno, relojFijo } from './ayudas.js';

let env;
beforeEach(() => (env = crearEntorno()));
afterEach(() => env.limpiar());

/** Ejecuta la CLI como proceso real, igual que un usuario en la terminal. */
function cli(...args) {
  const r = spawnSync(process.execPath, ['src/cli.js', ...args], {
    encoding: 'utf8',
    env: { ...process.env, TAREAS_ARCHIVO: env.archivo },
  });
  return { codigo: r.status, out: r.stdout, err: r.stderr, todo: r.stdout + r.stderr };
}
const SIN_TRAZA = /\n\s+at /;

describe('CE-15 Extremo a extremo de la CLI', () => {
  it('CE-15 flujo completo con códigos de salida 0/1/2 y sin trazas de pila', () => {
    let r = cli('agregar', 'Preparar', 'informe', '--prioridad', 'alta');
    expect(r).toMatchObject({ codigo: 0 });
    expect(r.out).toMatch(/Tarea creada: #1 \[pendiente\] \(alta\) Preparar informe/);
    expect(cli('agregar', 'Revisar', 'pruebas').codigo).toBe(0);
    expect(cli('estado', '1', 'completada').out).toMatch(/#1 \[completada\]/);
    r = cli('listar', '--estado', 'pendiente');
    expect(r.out.trim()).toBe('#2 [pendiente] (media) Revisar pruebas');
    expect(JSON.parse(cli('ver', '2').out).titulo).toBe('Revisar pruebas');
    expect(cli('eliminar', '2').out).toMatch(/Tarea #2 eliminada/);

    const invalido = cli('estado', '1', 'hecho');
    expect(invalido.codigo).toBe(1);
    expect(invalido.err).toMatch(/Error: Estado inválido/);
    const inexistente = cli('ver', '99');
    expect(inexistente.codigo).toBe(2);
    expect(inexistente.err).toMatch(/No existe una tarea con id 99/);
    expect(cli('agregar').codigo).toBe(1);
    expect(cli('volar').codigo).toBe(1);
    expect(cli('ayuda').out).toMatch(/Uso: tareas/);
    for (const x of [invalido, inexistente]) expect(x.todo).not.toMatch(SIN_TRAZA);

    writeFileSync(env.archivo, '{ esto no es json');
    const corrupto = cli('listar');
    expect(corrupto.codigo).toBe(0);
    expect(corrupto.err).toMatch(/Aviso: .*corrupto/i);
    expect(corrupto.todo).not.toMatch(SIN_TRAZA);
  });

  it('CN-16 error de persistencia en la CLI: código 3 y mensaje sin traza', () => {
    mkdirSync(env.archivo);
    const r = cli('agregar', 'X');
    expect(r.codigo).toBe(CODIGOS_SALIDA.PERSISTENCIA);
    expect(r.err).toMatch(/^Error: /);
    expect(r.todo).not.toMatch(SIN_TRAZA);
  });

  it('CE-15 la función ejecutar() es usable sin proceso y separa opciones', () => {
    expect(separarArgumentos(['a', '--x', '1', 'b'])).toEqual({ posicionales: ['a', 'b'], opciones: { x: '1' } });
    const opts = { archivo: env.archivo, reloj: relojFijo() };
    expect(ejecutar(['listar'], opts)).toEqual({ codigo: 0, salida: 'No hay tareas.' });
    expect(ejecutar([], opts).salida).toMatch(/Uso: tareas/);
    expect(ejecutar(['eliminar', '5'], opts).codigo).toBe(2);
    const roto = { archivo: env.archivo, reloj: () => { throw new Error('reloj no disponible'); } };
    expect(ejecutar(['agregar', 'x'], roto)).toEqual({ codigo: 4, salida: 'Error inesperado: reloj no disponible' });
  });
});
