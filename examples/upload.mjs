// Upload a local file through Wink's own storage and print the resulting URL.
//
//   node examples/upload.mjs <file>
//
// The upload policy is signed separately from the vesdk API. The file extension
// selects the video or photo policy (an image is rejected through the video
// policy with "MIME type not allowed"). upload.mjs only uploads; it does not
// start a render.

import fs from 'node:fs';
import { WinkHD } from '../index.mjs';

const [input] = process.argv.slice(2);
if (!input) {
  console.error('usage: node examples/upload.mjs <file>');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`no such file: ${input}`);
  process.exit(1);
}

const hd = new WinkHD();
const up = await hd.upload(input);

console.log('input      :', input);
console.log('url        :', up.url);
console.log('storage    :', up.storage);
console.log('policy     :', JSON.stringify({
  type: up.policy && up.policy.type,
  order: up.policy && up.policy.order,
}));
console.log('response   :', JSON.stringify(up.response).slice(0, 200));
