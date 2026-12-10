// Low level building blocks — no orchestration, no upload.
//
//   node examples/lowlevel.mjs

import {
  VesdkClient, sign, secretFor, buildDelivery, processVideo, uploadFile,
} from '../index.mjs';

// 1. the signer, standalone ------------------------------------------------
const s = sign('/builtin_material/localize', ['abc', 'def'], '6363893335161044992', 1700000000000);
console.log('sign          :', s);
console.log('secret(lookup):', secretFor('6363893335161044992'));

// 2. the request body, standalone ------------------------------------------
console.log('video body    :', buildDelivery('ai_repair', 'https://host/v.mp4',
  { operations: [['quality', 1], ['denoise', 2], ['super', 3]] }));
console.log('photo body    :', buildDelivery('ai_repair', 'https://host/p.jpg', { video: false }));

// 3. HTTP client, standalone -----------------------------------------------
const client = new VesdkClient();   // gid defaults to a fresh random numeric id
const init = await client.qualityInit();
console.log('quality_init  : HTTP', init.status, JSON.parse(init.body).meta.code);

// 4. upload + process, composed by hand ------------------------------------
// const up = await uploadFile('video.mp4');            // -> { url: '...' }
// const res = await processVideo(client, up.url);       // -> { msgId, result, raw }
