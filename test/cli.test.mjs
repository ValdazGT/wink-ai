import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sign } from 'wink-ai';

const root = fileURLToPath(new URL('..', import.meta.url));
const run = (args, runner = 'cli.js') => spawnSync(process.execPath, [path.join(root, runner), ...args], {
  cwd: root, encoding: 'utf8',
});

test('cli settings and features commands run through the wrapper', () => {
  const settings = run(['settings']);
  assert.equal(settings.status, 0);
  assert.match(settings.stdout, /settings file:/);
  assert.match(settings.stdout, /"scenario": "ai_repair"/);

  const features = run(['features']);
  assert.equal(features.status, 0);
  assert.match(features.stdout, /super-res\s+type=6\s+photo/);
});

test('cli sign matches the library signer', () => {
  const r = run(['sign', '/builtin_material/localize', 'a', 'b']);
  assert.equal(r.status, 0);
  const parsed = JSON.parse(r.stdout);
  const expected = sign('/builtin_material/localize', ['a', 'b'], '6363893335161044992',
    Number(parsed.sigTime));
  assert.equal(parsed.sig, expected.sig);
});

test('cli dry-run builds the plain feature body with media fields', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wink-cli-'));
  try {
    const png = path.join(dir, 'one.png');
    const png1x1 = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
      'base64',
    );
    fs.writeFileSync(png, png1x1);
    const r = run(['hd-file', png, '--feature', 'super-res', '--gear', '2k', '--dry-run']);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /"type": "6"/);
    assert.match(r.stdout, /"sr_mode": "2"/);
    assert.match(r.stdout, /"width": "1"/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('built esm and cjs cli entries both start', () => {
  for (const file of ['dist/esm/cli.js', 'dist/cjs/cli.cjs']) {
    const r = run(['features'], file);
    assert.equal(r.status, 0, file);
    assert.match(r.stdout, /quality-hd\s+type=2/);
  }
});
