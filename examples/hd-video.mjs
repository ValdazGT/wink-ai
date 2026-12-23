// HD / AI repair for a video, end to end.
//
//   node examples/hd-video.mjs <clip.mp4> [out.mp4] [level]
//
// level 1..4 maps to the app's quality gears (高清 / 超清 / 人像增强 / AI超清).
// This route uploads with the video policy and sends delivery type 22 with
// quality_ai_params {"1":{}} for level 1.

import fs from 'node:fs';
import { render, WinkHD, formatLine } from '../index.mjs';

const [input, out = 'out-video.mp4', levelArg = '1'] = process.argv.slice(2);
if (!input) {
  console.error('usage: node examples/hd-video.mjs <clip.mp4> [out.mp4] [level]');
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
  video: true,
  operations: [{ kind: 'quality', level }],
  output: { download: true, file: out },
  poll_ms: 5000,
  onProgress: (p, n) => {
    if (p && p.phase === 'delivery-retry') {
      console.error(`delivery throttled (${p.code}), retry ${p.attempt}`);
      return;
    }
    if (p) console.error(formatLine(WinkHD.snapshot(p), n));
  },
});

console.log('msg_id     :', res.msgId);
console.log('fields     :', JSON.stringify(res.fields));
console.log('result url :', res.result.media_data);
console.log('profile    :', JSON.stringify(res.result.media_profiles));
console.log(`saved      : ${res.saved} (${res.bytes} bytes)`);
