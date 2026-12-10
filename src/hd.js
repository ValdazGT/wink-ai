'use strict';

// High-level "HD video" flow: delivery -> poll -> result URL.
//
// Verified end-to-end against the live server with no account:
//   gid=1234567890 (any numeric device id) -> HTTP 200 -> msg_id
//   query -> error_code 0 + media_info_list[0].media_data (HD mp4 URL)

const fs = require('fs');
const { buildDelivery } = require('./delivery');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PENDING = new Set([0, 29901]);   // 29901 = task record not visible yet

/** The server only wants a numeric device id; rotating it clears per-device throttling. */
function randomGid() {
  return String(Math.floor(1e9 + Math.random() * 9e9));
}

/**
 * delivery with automatic retry. Code 1999 ("too many users right now") is a
 * per-device throttle: rotate the numeric gid and back off.
 */
async function deliverWithRetry(client, fields, opts = {}) {
  const max = opts.retries == null ? 6 : opts.retries;
  let last = null;
  for (let attempt = 0; attempt <= max; attempt++) {
    const d = await client.delivery(fields);
    let dj;
    try { dj = JSON.parse(d.body); } catch { dj = { meta: { code: -1, error: String(d.body).slice(0, 200) } }; }
    const code = dj.meta && dj.meta.code;
    if (d.status === 200 && code === 0) return dj;
    last = dj.meta || dj;
    if (code === 1999 && attempt < max) {
      const wait = Math.min(60000, Math.round(5000 * Math.pow(1.7, attempt)));
      if (opts.rotateGid !== false) client.setGid(randomGid());
      if (opts.onProgress) opts.onProgress({ phase: 'delivery-retry', attempt: attempt + 1, code, waitMs: wait, gid: client.gid });
      await sleep(wait);
      continue;
    }
    const hint = code === 1999 ? ' (throttled: try later, or --gid <another number>)' : '';
    const err = new Error(`delivery failed: HTTP ${d.status} ${(last && last.error) || ''}${hint}`);
    err.response = dj;
    throw err;
  }
  throw new Error('delivery failed: ' + JSON.stringify(last));
}

/**
 * @param {VesdkClient} client
 * @param {string} sourceUrl   public URL the server can fetch
 * @param {object} [opts]
 * @param {number} [opts.pollMs=5000]
 * @param {number} [opts.timeoutMs=900000]
 * @param {(resp:object, n:number)=>void} [opts.onProgress]
 * @param {'ai_repair'|'pro'|'quality_hd'} [opts.scenario='ai_repair']
 */
async function processVideo(client, sourceUrl, opts = {}) {
  const scenario = opts.scenario || 'ai_repair';
  const fields = opts.fields || buildDelivery(scenario, sourceUrl, opts);
  const dj = await deliverWithRetry(client, fields, opts);
  const msgId = dj.response.msg_id;
  const pollMs = opts.pollMs || 5000;
  const deadline = Date.now() + (opts.timeoutMs || 900000);

  let n = 0;
  while (Date.now() < deadline) {
    await sleep(pollMs);
    n++;
    const q = await client.query(msgId);
    const qj = JSON.parse(q.body);
    const r = qj.response || {};
    if (opts.onProgress) opts.onProgress(r, n);
    if (r.media_info_list && r.media_info_list.length && r.error_code === 0) {
      return { msgId, fields, result: r.media_info_list[0], raw: r };
    }
    if (r.error_code && !PENDING.has(r.error_code)) {
      const err = new Error(`task failed: ${r.error_code} ${r.error_msg || ''}`);
      err.response = r;
      throw err;
    }
  }
  throw new Error('timeout waiting for result');
}

async function download(url, outPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('download failed: HTTP ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

module.exports = { processVideo, download, randomGid, deliverWithRetry };
