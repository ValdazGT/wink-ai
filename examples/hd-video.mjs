// HD a video end to end: upload -> delivery -> poll -> download.
//
//   node examples/hd-video.mjs input.mp4 out.mp4

import { WinkHD } from '../index.mjs';

const [input = 'input.mp4', output = 'out.mp4'] = process.argv.slice(2);

const hd = new WinkHD({
  gid: '1234567890',                 // any numeric id, no account needed
  video: true,                       // video pipeline (delivery type 22)
  operations: [{ kind: 'quality', level: 1 }],  // 1 = 高清 / HD
  pollMs: 5000,
});

console.log('uploading', input);
const up = await hd.upload(input);
console.log('source   :', up.url);

const res = await hd.process(up.url, {
  onProgress: (p, n) => {
    if (p.phase === 'delivery-retry') console.log(`throttled, retry ${p.attempt}`);
    else console.log(`  poll ${n}: code=${p.error_code}`);
  },
});

console.log('msg_id   :', res.msgId);
console.log('result   :', res.result.media_data);
console.log('profile  :', JSON.stringify(res.result.media_profiles));

const bytes = await hd.download(res.result.media_data, output);
console.log(`saved    : ${output} (${bytes} bytes)`);
