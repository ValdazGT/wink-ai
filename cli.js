#!/usr/bin/env node
'use strict';

const { VesdkClient } = require('./src/api');
const { buildDelivery } = require('./src/delivery');
const { sign } = require('./src/sig');
const { processVideo, download } = require('./src/hd');
const { uploadFile } = require('./src/upload');

function usage() {
  console.log(`wink-hd — vesdk.meitu.com client (HD / AI repair)

usage:
  node cli.js sign <path> [value...]      print sig/sigTime/sigVersion
  node cli.js quality_init                GET /meitu_ai/quality_init
  node cli.js func_list                   GET /subscribe/func_list
  node cli.js hd <url>                    HD video from a public URL
  node cli.js hd-file <path>              upload the file via Wink's own storage,
                                          then run HD (no account needed)
  node cli.js upload <path>               upload only, print the storage URL
  node cli.js delivery <scenario> <url>   POST /meitu_ai/delivery
                                          scenario: ai_repair | pro | quality_hd
  node cli.js query <msg_id>              GET /meitu_ai/query

options:
  --gid <numeric>       device id; auto-rotated on throttling (default 1234567890)
  --ops <list>          operations, e.g. --ops quality:1,denoise:1,super:2
                        default: quality:1  (app's "HD/dasar", quality_ai_params {"1":{}})
  --level <n>           quality level 1..4 -> polling 1/11/13/54 (default 1)
  --open-degree <n>     only applied to quality level 3 (人像增强)
  --photo               use the photo pipeline (type 23) instead of video (22)
  --token <access-token>  account token (optional; signed too)
  --scenario <s>        ai_repair | pro | quality_hd (default ai_repair)
  --out <file>          download result to a file
  --poll-ms <n> / --timeout-ms <n> / --retries <n>
  --sign-id <clientId>  signing clientId (default 6363893335161044992)
  --client-id <id>      request client_id (default 1189857476)
  --json                raw JSON only
`);
}

async function main() {
  const argv = process.argv.slice(2);
  const opts = { json: false };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--gid') opts.gid = argv[++i];
    else if (a === '--token') opts.token = argv[++i];
    else if (a === '--level') opts.level = parseInt(argv[++i], 10);
    else if (a === '--open-degree') opts.openDegree = parseInt(argv[++i], 10);
    else if (a === '--scenario') opts.scenario = argv[++i];
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--poll-ms') opts.pollMs = parseInt(argv[++i], 10);
    else if (a === '--timeout-ms') opts.timeoutMs = parseInt(argv[++i], 10);
    else if (a === '--sign-id') opts.signId = argv[++i];
    else if (a === '--ops') opts.operations = argv[++i].split(',').map((s) => {
      const [k, l] = s.split(':');
      return [k.trim(), parseInt(l || '1', 10)];
    });
    else if (a === '--photo') opts.video = false;
    else if (a === '--client-id') opts.clientId = argv[++i];
    else if (a === '--json') opts.json = true;
    else pos.push(a);
  }
  const cmd = pos[0];
  if (!cmd) { usage(); process.exit(1); }

  if (cmd === 'sign') {
    const path = pos[1];
    if (!path) { usage(); process.exit(1); }
    console.log(JSON.stringify(sign(path, pos.slice(2), opts.signId || '6363893335161044992'), null, 2));
    return;
  }

  const client = new VesdkClient(opts);
  let r;
  if (cmd === 'quality_init') r = await client.qualityInit();
  else if (cmd === 'func_list') r = await client.funcList();
  else if (cmd === 'query') r = await client.query(pos[1]);
  else if (cmd === 'upload') {
    const path = pos[1];
    if (!path) { usage(); process.exit(1); }
    const r = await uploadFile(path, { type: opts.type || undefined, filename: path.split('/').pop() });
    console.log(r.url);
    return;
  } else if (cmd === 'hd-file') {
    const path = pos[1];
    if (!path) { usage(); process.exit(1); }
    const up = await uploadFile(path, { filename: path.split('/').pop() });
    if (!opts.json) console.log('uploaded   : ' + up.url);
    const res = await processVideo(client, up.url, opts);
    if (opts.json) { console.log(JSON.stringify(res)); return; }
    console.log('msg_id     : ' + res.msgId);
    console.log('result url : ' + res.result.media_data);
    if (res.result.media_profiles) console.log('profile    : ' + JSON.stringify(res.result.media_profiles));
    if (opts.out) {
      const bytes = await download(res.result.media_data, opts.out);
      console.log('saved      : ' + opts.out + ' (' + bytes + ' bytes)');
    }
    return;
  } else if (cmd === 'hd') {
    const url = pos[1];
    if (!url) { usage(); process.exit(1); }
    opts.scenario = opts.scenario || 'ai_repair';
    if (opts.scenario !== 'ai_repair' && opts.scenario !== 'pro' && opts.scenario !== 'quality_hd') {
      console.error('bad --scenario'); process.exit(1);
    }
    const res = await processVideo(client, url, opts);
    if (opts.json) { console.log(JSON.stringify(res)); return; }
    console.log('msg_id     : ' + res.msgId);
    console.log('result url : ' + res.result.media_data);
    if (res.result.media_profiles) {
      console.log('profile    : ' + JSON.stringify(res.result.media_profiles));
    }
    if (opts.out) {
      const bytes = await download(res.result.media_data, opts.out);
      console.log('saved      : ' + opts.out + ' (' + bytes + ' bytes)');
    }
    return;
  } else if (cmd === 'delivery') {
    const scenario = pos[1];
    const url = pos[2];
    if (!scenario || !url) { usage(); process.exit(1); }
    const fields = buildDelivery(scenario, url, opts);
    r = await client.delivery(fields);
    if (!opts.json) console.error('body: ' + JSON.stringify(fields));
  } else { usage(); process.exit(1); }

  if (opts.json) { console.log(r.body); return; }
  console.error('HTTP ' + r.status);
  try { console.log(JSON.stringify(JSON.parse(r.body), null, 2)); }
  catch { console.log(r.body); }
}

main().catch((e) => { console.error(e); process.exit(1); });
