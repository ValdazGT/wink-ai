import fs from "node:fs";
import { buildDelivery } from "./delivery.js";
import { randomGid } from "./api.js";
import { mintGid } from "./gid.js";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PENDING = /* @__PURE__ */ new Set([0, 29901]);
const RETRY_DELAYS_MS = [
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1200,
  1500,
  2e3,
  3e3,
  5e3,
  8e3,
  12e3,
  2e4,
  3e4
];
async function deliverWithRetry(client, fields, opts = {}) {
  const max = opts.retries == null ? RETRY_DELAYS_MS.length : opts.retries;
  let last = null;
  let renewed = false;
  let paced = 0;
  for (let attempt = 0; ; attempt++) {
    const d = await client.delivery(fields);
    let dj;
    try {
      dj = JSON.parse(d.body);
    } catch {
      dj = { meta: { code: -1, error: String(d.body).slice(0, 200) } };
    }
    const code = dj.meta && dj.meta.code;
    if (d.status === 200 && code === 0) return dj;
    last = dj.meta || dj;
    const errText = String(last && last.error || "");
    const durationLimit = code === 1999 && /不超过\d+s|只能导入不超过/.test(errText);
    if (code === 1999 && !durationLimit) {
      if (!renewed && opts.renewGid !== false) {
        renewed = true;
        const minted = await mintGid();
        if (minted) client.setGid(minted.gid);
        else if (opts.rotateGid !== false) client.setGid(randomGid());
        if (opts.onProgress) opts.onProgress({ phase: "gid-renew", code, gid: client.gid });
        continue;
      }
      if (paced < max) {
        const base = RETRY_DELAYS_MS[Math.min(paced, RETRY_DELAYS_MS.length - 1)];
        const wait = Math.round(base * (0.85 + Math.random() * 0.3));
        if (opts.rotateGid !== false) client.setGid(randomGid());
        paced++;
        if (opts.onProgress) opts.onProgress({ phase: "delivery-retry", attempt: paced, code, waitMs: wait, gid: client.gid });
        await sleep(wait);
        continue;
      }
    }
    const hint = code === 1999 ? " (throttled: try later, or --gid <another number>)" : "";
    const err = new Error(`delivery failed: HTTP ${d.status} ${last && last.error || ""}${hint}`);
    err.response = dj;
    throw err;
  }
}
async function processVideo(client, sourceUrl, opts = {}) {
  const scenario = opts.scenario || "ai_repair";
  const fields = opts.fields || buildDelivery(scenario, sourceUrl, opts);
  const dj = await deliverWithRetry(client, fields, opts);
  const msgId = dj.response.msg_id;
  const pollMs = opts.pollMs || 5e3;
  const deadline = Date.now() + (opts.timeoutMs || 9e5);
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
      const err = new Error(`task failed: ${r.error_code} ${r.error_msg || ""}`);
      err.response = r;
      throw err;
    }
  }
  throw new Error("timeout waiting for result");
}
async function download(url, outPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("download failed: HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return buf.length;
}
export {
  RETRY_DELAYS_MS,
  deliverWithRetry,
  download,
  processVideo,
  randomGid,
  sleep
};
