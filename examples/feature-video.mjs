// Run one named video feature end to end (upload → delivery → poll → download).
//
//   node examples/feature-video.mjs <clip.mp4> [feature] [out.mp4]
//
// Examples:
//   node examples/feature-video.mjs clip.mp4 frame-interpolation out-60fps.mp4
//   node examples/feature-video.mjs clip.mp4 super-res-video out-1080p.mp4
//   node examples/feature-video.mjs clip.mp4 cutout out-cutout.mp4
//
// See `node cli.js features` for the full list. Video deliveries need width,
// height, size, duration, fps, frames and orientation_tag; the client reads them
// from the local clip with src/media.js and adds them to the form fields.

import fs from 'node:fs';
import { render, resolveFeature } from '../index.mjs';

const [input, feature = 'frame-interpolation', out = 'out-video.mp4'] = process.argv.slice(2);

if (!input) {
  console.error('usage: node examples/feature-video.mjs <clip.mp4> [feature] [out.mp4]');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`no such file: ${input}`);
  process.exit(1);
}

let info;
try {
  info = resolveFeature(feature);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
if (info.media !== 'video') {
  console.error(`${info.key} is a ${info.media} feature; use examples/feature-photo.mjs`);
  process.exit(1);
}

console.log('input      :', input);
console.log('feature    :', info.key, `(type ${info.type})`);
console.log('params     :', JSON.stringify(info.params));

const res = await render(input, {
  feature: info.key,
  output: { download: true, file: out },
  poll_ms: 5000,
  onProgress: (p) => {
    if (p && p.phase === 'delivery-retry') {
      console.error(`delivery throttled (${p.code}), retry ${p.attempt}`);
    }
  },
});

console.log('msg_id     :', res.msgId);
console.log('fields     :', JSON.stringify(res.fields));
console.log('result url :', res.result.media_data);
console.log('profile    :', JSON.stringify(res.result.media_profiles));
console.log(`saved      : ${res.saved} (${res.bytes} bytes)`);
