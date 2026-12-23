// HD / AI repair for a photo, end to end.
//
//   node examples/hd-image.mjs <photo.jpg> [out.jpg] [level]
//
// level 1..4 maps to the app's quality gears (高清 / 超清 / 人像增强 / AI超清).
// The photo pipeline uses the image upload policy and delivery type 23 with the
// photo polling keys; see docs/15-images-and-videos.md.

import fs from 'node:fs';
import { render } from '../index.mjs';

const [input, out = 'out-image.jpg', levelArg = '1'] = process.argv.slice(2);
if (!input) {
  console.error('usage: node examples/hd-image.mjs <photo.jpg> [out.jpg] [level]');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`no such file: ${input}`);
  process.exit(1);
}
const level = Number(levelArg);
if (!Number.isInteger(level) || level < 1 || level > 4) {
  console.error('level must be 1..4');
  process.exit(1);
}

console.log('input      :', input);
console.log('level      :', level);

const res = await render(input, {
  video: false,
  operations: [{ kind: 'quality', level }],
  output: { download: true, file: out },
  poll_ms: 4000,
});

console.log('msg_id     :', res.msgId);
console.log('fields     :', JSON.stringify(res.fields));
console.log('result url :', res.result.media_data);
console.log('profile    :', JSON.stringify(res.result.media_profiles));
console.log(`saved      : ${res.saved} (${res.bytes} bytes)`);
