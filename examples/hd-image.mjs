// HD an image end to end.
//
//   node examples/hd-image.mjs input.jpg out.jpg
//
// Differs from the video flow in three places: the upload policy key
// (vesdk-wink-photo, which the server checks against an image MIME allowlist),
// the delivery type (23), and the quality_ai_params keys (photo polling types).

import { WinkHD } from '../index.mjs';

const [input = 'input.jpg', output = 'out.jpg'] = process.argv.slice(2);

const hd = new WinkHD({
  gid: '1234567890',
  video: false,                      // image pipeline (delivery type 23)
  operations: [{ kind: 'quality', level: 1 }],  // 1 = 高清 / HD
  pollMs: 4000,
});

console.log('uploading', input);
const up = await hd.upload(input, { type: 'vesdk-wink-photo' });
console.log('source   :', up.url);

const res = await hd.process(up.url, {
  video: false,
  operations: [{ kind: 'quality', level: 1 }],
});

console.log('msg_id   :', res.msgId);
console.log('result   :', res.result.media_data);
console.log('profile  :', JSON.stringify(res.result.media_profiles));

const bytes = await hd.download(res.result.media_data, output);
console.log(`saved    : ${output} (${bytes} bytes)`);
