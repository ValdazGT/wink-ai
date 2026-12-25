import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveFeature, applyFeature, featureList, FEATURES, ALIASES,
  buildDelivery, buildOperations, parseParams, normalizeOptions, validateSettings,
} from 'wink-ai';

test('feature registry resolves keys, aliases and gears', () => {
  assert.ok(featureList().length >= 20);
  assert.equal(resolveFeature('sr', { gear: '4k' }).type, '6');
  assert.equal(resolveFeature('color-unify').type, '211');
  assert.equal(resolveFeature('cutout').media, 'video');
  assert.equal(resolveFeature('old-photo').type, '174');
  assert.equal(resolveFeature('blur-photo').type, '125');
  assert.equal(resolveFeature('high-blur-restore').media, 'photo');
  assert.equal(resolveFeature('uhd-video').type, '54');
  assert.equal(resolveFeature('uhd-video').params.classical, '1');
  assert.equal(resolveFeature('game').type, '91');
  assert.equal(resolveFeature('concert').type, '128');
  assert.equal(resolveFeature('animation').type, '111');
  assert.equal(resolveFeature('product').type, '72');
  assert.equal(resolveFeature('chart-text').type, '73');
  assert.equal(resolveFeature('old-photo').type, '174');
  assert.equal(resolveFeature('anime-video').type, '112');
  assert.equal(resolveFeature('concert-video').type, '129');
  assert.equal(resolveFeature('product-video').type, '154');
  assert.equal(resolveFeature('remove-text').type, '99');
  assert.equal(resolveFeature('text-eraser').type, '99');
  assert.equal(resolveFeature('erase-text').type, '99');
  assert.equal(resolveFeature('remove-watermark').type, '95');
  assert.equal(resolveFeature('watermark-eraser').type, '95');
  assert.equal(resolveFeature('remove-watermark-video').type, '94');
  assert.equal(resolveFeature('face-super-res').type, '137');
  assert.equal(resolveFeature('color-boost').type, '15');
  assert.equal(resolveFeature('vivid').type, '15');
  assert.equal(resolveFeature('night').type, '20');
  assert.equal(resolveFeature('noise').type, '10');
  assert.equal(resolveFeature('portrait').type, '24');
  assert.equal(resolveFeature('super-video').type, '5');
  assert.equal(resolveFeature('frames').type, '4');
  assert.equal(resolveFeature('color-boost-video').type, '14');
  assert.equal(resolveFeature('night-video').type, '19');
  assert.equal(resolveFeature('noise-video').type, '9');
  assert.equal(resolveFeature('watermark-eraser-video').type, '94');
  assert.throws(() => resolveFeature('nope'), /unknown feature/);
  assert.throws(() => resolveFeature('super-res', { gear: '9k' }), /unknown gear/);
  assert.equal(FEATURES['super-res'].type, '6');
});

test('feature aliases are unique English names and match every key', () => {
  const seen = new Map();
  for (const [key, f] of Object.entries(FEATURES)) {
    for (const alias of f.aliases || []) {
      assert.ok(!FEATURES[alias], `alias ${alias} shadows a feature key`);
      assert.equal(ALIASES[alias], key);
      assert.ok(!seen.has(alias), `duplicate alias ${alias}`);
      assert.notEqual(seen.get(alias), key);
      seen.set(alias, key);
    }
  }
  assert.equal(ALIASES['photo-hd'], 'quality-hd');
  assert.equal(ALIASES['text-eraser'], 'text-erase');
  assert.equal(ALIASES['watermark-eraser'], 'watermark-erase');
  assert.equal(ALIASES['concert'], 'concert-restore');
  assert.equal(ALIASES['animation'], 'anime-repair');
  assert.equal(ALIASES['product'], 'product-repair');
  assert.equal(ALIASES['text-repair'], 'text-chart-repair');
});

test('applyFeature sets scenario, type, media and params', () => {
  const out = applyFeature({ feature: 'super-res', gear: '8k', params: { width: '10' } });
  assert.equal(out.scenario, 'plain');
  assert.equal(out.type, '6');
  assert.equal(out.video, false);
  assert.deepEqual(out.params, { sr_mode: '4', width: '10' });
});

test('buildDelivery covers the ai_repair, plain and feature paths', () => {
  const video = buildDelivery('ai_repair', 'https://host/v.mp4', { operations: [['quality', 1]] });
  assert.equal(video.type, '22');
  assert.equal(video.quality_ai_params, '{"1":{}}');

  const photo = buildDelivery('ai_repair', 'https://host/p.jpg', { video: false, operations: [['quality', 2]] });
  assert.equal(photo.type, '23');
  assert.equal(photo.quality_ai_params, '{"12":{"return_ext":1}}');

  const photoUhd = buildDelivery('ai_repair', 'https://host/p.jpg', { video: false, operations: [['quality', 4]] });
  assert.equal(photoUhd.type, '55');
  assert.equal(photoUhd.classical, '1');
  assert.equal(photoUhd.quality_ai_params, undefined);

  const videoUhd = buildDelivery('ai_repair', 'https://host/v.mp4', { video: true, operations: [['quality', 4]] });
  assert.equal(videoUhd.type, '54');
  assert.equal(videoUhd.classical, '1');
  assert.equal(videoUhd.quality_ai_params, undefined);
  assert.equal(videoUhd.ext_params, undefined);

  const feature = buildDelivery('plain', 'https://host/p.jpg', { feature: 'quality-hd' });
  assert.equal(feature.type, '2');
  assert.equal(feature.sr_mode, undefined);

  const withParams = buildDelivery('plain', 'https://host/p.jpg', {
    scenario: 'plain', type: '6', params: { sr_mode: 3, material_id: 7 },
  });
  assert.equal(withParams.type, '6');
  assert.equal(withParams.sr_mode, '3');
  assert.equal(withParams.material_id, '7');
});

test('buildOperations builds the expected operation list and keys', () => {
  const out = buildOperations([['quality', 2], ['denoise', 1], ['super', 3]]);
  assert.deepEqual(JSON.parse(out.ext_params), {
    operationList: [{ type: 1, level: 2 }, { type: 3, level: 1 }, { type: 2, level: 3 }],
  });
  assert.deepEqual(JSON.parse(out.quality_ai_params), {
    11: {}, 9: { denoise_level: 'low' }, 5: { sr_mode: 3 },
  });
});

test('params parsing and option normalization accept both option shapes', () => {
  assert.deepEqual(parseParams('a:1,b=2'), { a: '1', b: '2' });
  assert.deepEqual(parseParams({ a: 1, b: null }), { a: '1' });
  const opts = normalizeOptions({
    feature: 'text-erase',
    params: { width: 10 },
    poll_ms: 1234,
    output: { download: false, file: 'out.jpg' },
    upload: { provider: 'oss' },
  });
  assert.equal(opts.feature, 'text-erase');
  assert.equal(opts.pollMs, 1234);
  assert.equal(opts.download, false);
  assert.equal(opts.out, 'out.jpg');
  assert.equal(opts.uploadProvider, 'oss');
  assert.deepEqual(opts.params, { width: '10' });
  const bufOpts = normalizeOptions({ filename: 'x.png', mime: 'image/png' });
  assert.equal(bufOpts.uploadFilename, 'x.png');
  assert.equal(bufOpts.uploadMime, 'image/png');
});

test('settings validation rejects bad values', () => {
  assert.deepEqual(validateSettings({ scenario: 'ai_repair', feature: 'super-res', gear: '2k' }), []);
  assert.match(validateSettings({ feature: 'does-not-exist' })[0], /unknown feature/);
  assert.match(validateSettings({ scenario: 'bad' })[0], /scenario/);
  assert.match(validateSettings({ gid: 'abc' })[0], /gid/);
});
