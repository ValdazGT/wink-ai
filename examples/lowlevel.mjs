// Low-level building blocks — the pieces without the WinkHD facade.
//
//   node examples/lowlevel.mjs
//   node examples/lowlevel.mjs <file> [out]
//
// With no file, the script only prints offline values and one account-free HTTP
// probe. With a file it also uploads the file and runs a plain HD task, composing
// uploadFile + processVideo by hand.

import {
  VesdkClient, sign, secretFor, signedParams, buildDelivery,
  uploadFile, processVideo, download,
  defaultUploadType, guessMime, isPhotoFile, VIDEO_TYPE,
} from '../index.mjs';
import fs from 'node:fs';

// 1. Signer, standalone ------------------------------------------------------

const sig = sign('/builtin_material/localize', ['abc', 'def'], '6363893335161044992', 1700000000000);
console.log('sign          :', JSON.stringify(sig));
console.log('secret(lookup):', secretFor('6363893335161044992'));
console.log('signed params :', JSON.stringify(
  signedParams('/meitu_ai/query', [['msg_id', 'x']], '6363893335161044992', { tsMs: 1700000000000 }),
));

// 2. Delivery bodies, standalone --------------------------------------------

console.log('video body    :', JSON.stringify(buildDelivery('ai_repair', 'https://host/v.mp4', {
  operations: [['quality', 1], ['denoise', 2], ['super', 3]],
})));
console.log('photo body    :', JSON.stringify(buildDelivery('ai_repair', 'https://host/p.jpg', { video: false })));
console.log('feature body  :', JSON.stringify(buildDelivery('plain', 'https://host/p.jpg', {
  feature: 'super-res', gear: '2k',
})));

// 3. Raw HTTP client --------------------------------------------------------

const client = new VesdkClient(); // a fresh random numeric gid; no account needed
const init = await client.qualityInit();
console.log('quality_init  : HTTP', init.status, JSON.parse(init.body).meta.code);

// 4. Manual upload -> process -> download (only when a file is passed) -----

const [file, out] = process.argv.slice(2);
if (file) {
  if (!fs.existsSync(file)) {
    console.error(`no such file: ${file}`);
    process.exit(1);
  }
  const isPhoto = isPhotoFile(file);
  const up = await uploadFile(file, {
    type: defaultUploadType(file, !isPhoto),
    filename: file.split('/').pop(),
    mime: guessMime(file),
  });
  console.log('uploaded      :', up.url);

  const res = await processVideo(client, up.url, {
    scenario: 'ai_repair',
    video: !isPhoto,
    operations: [['quality', 1]],
    onProgress: (p, n) => {
      if (p && p.phase === 'delivery-retry') return;
      if (p) console.error(`  poll ${n}: code=${p.error_code} alg=${p.duration && p.duration.alg_process_time}`);
    },
  });
  console.log('msg_id        :', res.msgId);
  console.log('result url    :', res.result.media_data);
  if (out) {
    const bytes = await download(res.result.media_data, out);
    console.log(`saved         : ${out} (${bytes} bytes)`);
  }
}

// The same uploads can use uploadFile + photo/video policies explicitly:
console.log('photo policy  :', VIDEO_TYPE, '→', defaultUploadType('photo.jpg', false));
