// Auditoría previa a publicar. Nunca imprime la clave ni el contenido de los archivos.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Las claves de RAWG son 32 caracteres hexadecimales.
const KEY_PATTERNS = [/[?&]key=[0-9a-f]{32}\b/i, /RAWG_API_KEY["']?\s*[=:]\s*["']?[0-9a-f]{32}\b/i];
const ENV_FILE = /(^|\/)\.env(\..+)?$/;
const FORBIDDEN_IN_SOURCE = [
  [/dangerouslySetInnerHTML|\.(inner|outer)HTML\b|insertAdjacentHTML|document\.write\b/, 'inserta HTML sin escapar'],
  [/\beval\(|new Function\(/, 'ejecuta texto como código'],
  [/RAWG_API_KEY|VITE_\w*KEY/, 'referencia la clave desde el navegador'],
  [/api\.rawg\.io/, 'llama a RAWG sin pasar por el proxy'],
];
// Marca el inicio de cada commit en la salida de `git log`.
const COMMIT_MARK = '\u0001';

function git(root, ...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/** Valores de la clave presentes en el entorno o en los archivos `.env` locales. */
export function findKeys(root, env = process.env) {
  const keys = new Set([env.RAWG_API_KEY?.trim()]);
  for (const name of readdirSync(root)) {
    if (!ENV_FILE.test(name) || name === '.env.example') continue;
    const text = readFileSync(join(root, name), 'utf8');
    for (const [, value] of text.matchAll(/^\s*(?:export\s+)?RAWG_API_KEY\s*=\s*(.*)$/gm)) {
      keys.add(value.trim().replace(/^(["'])(.*)\1$/, '$2'));
    }
  }
  return [...keys].filter(Boolean);
}

function leaks(text, keys) {
  return keys.some((key) => text.includes(key)) || KEY_PATTERNS.some((pattern) => pattern.test(text));
}

/** Commits de cualquier rama con la clave en el mensaje o en los cambios, incluidas las fusiones. */
function leakedCommits(root, keys) {
  // %B añade el mensaje y -m los cambios hechos al resolver una fusión.
  const log = git(root, 'log', '--all', '-m', '--text', '--no-textconv', '-p', '--format=%x01%h%n%B');
  const hashes = log
    .split(COMMIT_MARK)
    .filter((entry) => entry && leaks(entry, keys))
    .map((entry) => entry.match(/^[0-9a-f]+/)?.[0] ?? 'desconocido');
  return new Set(hashes);
}

export function runChecks(root, env = process.env) {
  const keys = findKeys(root, env);
  const findings = [];
  const report = (check, location, reason) => findings.push({ check, location, reason });

  const versionable = git(root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard')
    .split('\0')
    .filter(Boolean);
  for (const file of versionable) {
    if (ENV_FILE.test(file) && !file.endsWith('.env.example')) {
      report('entorno', file, 'archivo de entorno que Git puede versionar');
    }
    const path = join(root, file);
    if (existsSync(path) && leaks(readFileSync(path, 'utf8'), keys)) {
      report('archivos', file, 'contiene una clave');
    }
  }

  for (const hash of leakedCommits(root, keys)) report('historial', hash, 'commit con una clave');

  const built = walk(join(root, 'dist'));
  for (const path of built) {
    const text = readFileSync(path, 'utf8');
    if (leaks(text, keys) || /api\.rawg\.io|RAWG_API_KEY/.test(text)) {
      report('compilado', relative(root, path), 'contiene la clave o llama directamente a RAWG');
    }
  }

  for (const path of walk(join(root, 'src'))) {
    if (/\.test\.[jt]sx?$/.test(path)) continue;
    const text = readFileSync(path, 'utf8');
    for (const [pattern, reason] of FORBIDDEN_IN_SOURCE) {
      if (pattern.test(text)) report('código', relative(root, path), reason);
    }
  }

  return { findings, hasKey: keys.length > 0, hasBuild: built.length > 0 };
}

function main() {
  const { findings, hasKey, hasBuild } = runChecks(process.cwd());

  if (!hasKey) {
    console.warn('AVISO: no hay RAWG_API_KEY configurada. Solo se buscan patrones, no tu clave exacta.');
  }
  if (!hasBuild) console.warn('AVISO: no existe dist/. Ejecuta `npm run build` para revisar el compilado.');

  if (findings.length === 0) {
    console.log('OK: sin fugas en archivos, historial, compilado ni código fuente.');
    return;
  }
  for (const { check, location, reason } of findings) console.error(`FALLO [${check}] ${location}: ${reason}`);
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
