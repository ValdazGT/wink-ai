// Copies the files tsup does not emit: declaration file, default settings and
// the nested package.json that marks dist/esm as ESM.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');

fs.mkdirSync(path.join(dist, 'types'), { recursive: true });
fs.copyFileSync(path.join(root, 'src', 'index.d.ts'), path.join(dist, 'types', 'index.d.ts'));
fs.copyFileSync(path.join(root, 'settings.json'), path.join(dist, 'settings.json'));
fs.writeFileSync(path.join(dist, 'esm', 'package.json'), JSON.stringify({ type: 'module' }, null, 2) + '\n');
fs.chmodSync(path.join(dist, 'esm', 'cli.js'), 0o755);
