import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runChecks } from './security-check.mjs';

const KEY = 'clave-falsa-de-prueba-123';
let root;

const write = (file, content) => {
  mkdirSync(join(root, file, '..'), { recursive: true });
  writeFileSync(join(root, file), content);
};
const git = (...args) =>
  execFileSync('git', ['-c', 'user.name=prueba', '-c', 'user.email=prueba@example.test', ...args], { cwd: root });
const commit = () => {
  git('add', '-A');
  git('commit', '-q', '-m', 'prueba');
};
const checks = () => runChecks(root, {}).findings.map(({ check }) => check);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'auditoria-'));
  git('init', '-q');
  write('.gitignore', '.env\ndist/\n');
  write('.env.example', 'RAWG_API_KEY=\n');
  write('.env', `RAWG_API_KEY="${KEY}"\n`);
  write('src/app.js', 'export const saludo = "hola";\n');
  commit();
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('auditoría de seguridad', () => {
  it('pasa en un repositorio limpio', () => {
    expect(runChecks(root, {})).toMatchObject({ findings: [], hasKey: true });
  });

  it('detecta la clave en un archivo que se puede versionar', () => {
    write('notas.txt', `mi clave: ${KEY}`);
    expect(checks()).toEqual(['archivos']);
  });

  it('detecta la clave en el historial aunque ya se haya borrado', () => {
    write('notas.txt', KEY);
    commit();
    rmSync(join(root, 'notas.txt'));
    commit();

    expect(checks()).toContain('historial');
    expect(checks()).not.toContain('archivos');
  });

  it('detecta la clave en el mensaje de un commit', () => {
    git('commit', '-q', '--allow-empty', '-m', 'ajuste', '-m', `uso ${KEY}`);
    expect(checks()).toEqual(['historial']);
  });

  it('detecta la clave introducida solo al resolver una fusión', () => {
    git('switch', '-q', '-c', 'rama');
    write('rama.txt', 'rama');
    commit();
    git('switch', '-q', '-');
    git('merge', '-q', '--no-ff', '--no-commit', 'rama');
    write('fusion.txt', KEY);
    commit();
    rmSync(join(root, 'fusion.txt'));
    commit();

    expect(checks()).toEqual(['historial', 'historial']);
  });

  it('detecta un .env que Git no ignora', () => {
    write('.env.production', 'OTRA=1\n');
    expect(checks()).toEqual(['entorno']);
  });

  it('detecta la clave o llamadas directas en el compilado', () => {
    write('dist/a.js', `fetch("x?k=${KEY}")`);
    write('dist/b.js', 'fetch("https://api.rawg.io/api/games")');
    expect(checks()).toEqual(['compilado', 'compilado']);
  });

  it('detecta una clave con formato de RAWG sin conocer su valor', () => {
    write('config.js', `const url = "/games?key=${'0123456789abcdef'.repeat(2)}";`);
    expect(checks()).toEqual(['archivos']);
  });

  it.each([
    'el.innerHTML = nombre;',
    '<div dangerouslySetInnerHTML={{ __html: x }} />',
    'eval(texto)',
    'import.meta.env.VITE_RAWG_KEY',
  ])('detecta código prohibido en src: %s', (code) => {
    write('src/malo.jsx', code);
    expect(checks()).toContain('código');
  });

  it('falla desde la terminal sin imprimir la clave', () => {
    write('notas.txt', KEY);
    const script = resolve('scripts/security-check.mjs');
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('notas.txt');
    expect(result.stdout + result.stderr).not.toContain(KEY);
  });
});

describe('proyecto real', () => {
  it('no usa APIs de HTML inseguras ni referencia la clave en src/', () => {
    const findings = runChecks(process.cwd(), {}).findings.filter(({ check }) => check === 'código');
    expect(findings).toEqual([]);
  });
});
