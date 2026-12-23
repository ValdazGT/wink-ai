// Run one named photo feature end to end (upload → delivery → poll → download).
//
//   node examples/feature-photo.mjs <photo.jpg> [feature] [gear] [out.jpg]
//
// Examples:
//   node examples/feature-photo.mjs photo.jpg color-enhance out.jpg
//   node examples/feature-photo.mjs photo.jpg super-res 4k photo-4k.jpg
//   node examples/feature-photo.mjs photo.jpg old-photo-restore out.jpg
//
// See `node cli.js features` for the full list. Media facts (width/height/size)
// are read from the local file; the module call uses the same settings-shaped
// options object as the CLI.

import fs from 'node:fs';
import { render, resolveFeature } from '../index.mjs';

const [input, feature = 'color-enhance', gear = '', out = 'out-photo.jpg'] = process.argv.slice(2);

if (!input) {
  console.error('usage: node examples/feature-photo.mjs <photo.jpg> [feature] [gear] [out.jpg]');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`no such file: ${input}`);
  process.exit(1);
}

let info;
try {
  info = resolveFeature(feature, { gear: gear || undefined });
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
if (info.media !== 'photo') {
  console.error(`${info.key} is a ${info.media} feature; use examples/feature-video.mjs`);
  process.exit(1);
}

console.log('input      :', input);
console.log('feature    :', info.key, `(type ${info.type})`, gear ? `gear=${gear}` : '');
console.log('params     :', JSON.stringify(info.params));

const res = await render(input, {
  feature: info.key,
  gear: gear || undefined,
  output: { download: true, file: out },
  poll_ms: 5000,
});

console.log('msg_id     :', res.msgId);
console.log('fields     :', JSON.stringify(res.fields));
console.log('result url :', res.result.media_data);
console.log(`saved      : ${res.saved} (${res.bytes} bytes)`);
