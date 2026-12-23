import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from 'wink-hd';

const require = createRequire(import.meta.url);
const cjs = require('wink-hd');

test('ESM and CJS entry points expose the same core API', () => {
  for (const name of ['WinkHD', 'render', 'sign', 'buildDelivery', 'uploadFile', 'FEATURES']) {
    assert.equal(typeof esm[name], name === 'FEATURES' ? 'object' : 'function', `esm ${name}`);
    assert.equal(typeof cjs[name], name === 'FEATURES' ? 'object' : 'function', `cjs ${name}`);
  }
});

test('signer produces the known vector in both builds', () => {
  const expected = '75a535a0e00fd2bac2445090d6a5ed8c';
  const args = ['/builtin_material/localize', ['abc', 'def'], '6363893335161044992', 1700000000000];
  assert.equal(esm.sign(...args).sig, expected);
  assert.equal(cjs.sign(...args).sig, expected);
  assert.deepEqual(esm.sign(...args), cjs.sign(...args));
});

test('default settings resolve to the packaged settings.json in both builds', () => {
  for (const mod of [esm, cjs]) {
    const loaded = mod.loadSettings();
    assert.equal(loaded.found, true);
    assert.match(loaded.path.replaceAll('\\', '/'), /\/dist\/settings\.json$/);
    assert.equal(loaded.settings.scenario, 'ai_repair');
  }
});

test('feature and delivery helpers work from the CJS build', () => {
  assert.deepEqual(cjs.resolveFeature('super-res', { gear: '2k' }).params, { sr_mode: '2' });
  const body = cjs.buildDelivery('plain', 'https://host/p.jpg', { feature: 'text-erase' });
  assert.equal(body.type, '15');
  assert.equal(body.source_url, 'https://host/p.jpg');
});
