// The settings.json-shaped options object, without any network call.
//
//   node examples/render-options.mjs
//
// Shows what a feature/gear/params object turns into before a delivery is sent.
// buildDelivery() is the same body the client posts to /meitu_ai/delivery.

import { WinkHD, resolveFeature, featureList } from '../index.mjs';

const hd = new WinkHD({ settings: { output: { download: false } } });

// 1. Named feature + gear: feature fills scenario/type/video/params.
const sr = hd.buildDelivery('https://host/photo.jpg', {
  feature: 'super-res',
  gear: '2k',
});
console.log('super-res 2k  :', JSON.stringify(sr));

// 2. Same thing with explicit params layered on top of the feature defaults.
const sr4k = hd.buildDelivery('https://host/photo.jpg', {
  feature: 'super-res',
  params: { sr_mode: 4 },
});
console.log('super-res 8k  :', JSON.stringify(sr4k));

// 3. Plain delivery without the registry: type + extra form fields.
const plain = hd.buildDelivery('https://host/photo.jpg', {
  scenario: 'plain',
  type: '15',
  params: { width: '1024', height: '1536', size: '549064' },
});
console.log('plain 15      :', JSON.stringify(plain));

// 4. Classic HD (ai_repair) with an operations list.
const hdBody = hd.buildDelivery('https://host/clip.mp4', {
  scenario: 'ai_repair',
  video: true,
  operations: [{ kind: 'quality', level: 2 }, { kind: 'denoise', level: 1 }],
});
console.log('ai_repair     :', JSON.stringify(hdBody));

// 5. Constructor with an inline settings object (no file needed).
const photoHd = new WinkHD({
  settings: {
    video: false,
    operations: [{ kind: 'quality', level: 4 }],
    output: { download: false },
  },
});
console.log('photo options :', JSON.stringify(photoHd.opts));

// 6. The feature registry itself.
console.log('known features:', featureList().map((f) => `${f.key}(${f.type},${f.media})`).join(' '));
console.log('resolved      :', JSON.stringify(resolveFeature('super-res', { gear: '4k' })));
