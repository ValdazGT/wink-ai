// Run one named standalone feature end to end.
//
//   node examples/feature.mjs photo.jpg super-res 2k out.jpg
//   node examples/feature.mjs clip.mp4 frame-interpolation
//
// Uses the module's settings.json-shaped options object.

import { render } from '../index.mjs';

const [input = 'photo.jpg', feature = 'color-enhance', gear = '', output = ''] = process.argv.slice(2);

const res = await render(input, {
  feature,
  gear: gear || undefined,
  output: output ? { download: true, file: output } : { download: false },
  poll_ms: 5000,
});

console.log('msg_id   :', res.msgId);
console.log('result   :', res.result.media_data);
if (res.saved) console.log(`saved    : ${res.saved} (${res.bytes} bytes)`);
