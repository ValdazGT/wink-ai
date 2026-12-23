// Builds src/ into dist/esm and dist/cjs, one output file per source file.
// ESM keeps .js imports; CJS emits .cjs files and rewrites relative requires.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const srcDir = path.join(root, 'src');
const entries = fs.readdirSync(srcDir)
  .filter((f) => f.endsWith('.js'))
  .map((f) => path.join(srcDir, f));

fs.rmSync(dist, { recursive: true, force: true });

await build({
  entryPoints: entries,
  outdir: path.join(dist, 'esm'),
  bundle: false,
  format: 'esm',
  target: 'node18',
  platform: 'node',
  logLevel: 'warning',
});

await build({
  entryPoints: entries,
  outdir: path.join(dist, 'cjs'),
  bundle: false,
  format: 'cjs',
  target: 'node18',
  platform: 'node',
  outExtension: { '.js': '.cjs' },
  logLevel: 'warning',
});

for (const file of fs.readdirSync(path.join(dist, 'cjs'))) {
  if (!file.endsWith('.cjs')) continue;
  const p = path.join(dist, 'cjs', file);
  const out = fs.readFileSync(p, 'utf8')
    .replace(/require\("\.\/([A-Za-z0-9_-]+)\.js"\)/g, 'require("./$1.cjs")');
  fs.writeFileSync(p, out);
}

fs.mkdirSync(path.join(dist, 'types'), { recursive: true });
fs.copyFileSync(path.join(srcDir, 'index.d.ts'), path.join(dist, 'types', 'index.d.ts'));
fs.copyFileSync(path.join(root, 'settings.json'), path.join(dist, 'settings.json'));
fs.writeFileSync(path.join(dist, 'esm', 'package.json'), JSON.stringify({ type: 'module' }, null, 2) + '\n');
for (const f of ['esm/cli.js', 'cjs/cli.cjs']) fs.chmodSync(path.join(dist, f), 0o755);
