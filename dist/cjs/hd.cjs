var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var hd_exports = {};
__export(hd_exports, {
  RETRY_DELAYS_MS: () => RETRY_DELAYS_MS,
  deliverWithRetry: () => deliverWithRetry,
  download: () => download,
  processVideo: () => processVideo,
  randomGid: () => import_api.randomGid,
  sleep: () => sleep
});
module.exports = __toCommonJS(hd_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_delivery = require("./delivery.cjs");
var import_api = require("./api.cjs");
var import_gid = require("./gid.cjs");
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
        const minted = await (0, import_gid.mintGid)();
        if (minted) client.setGid(minted.gid);
        else if (opts.rotateGid !== false) client.setGid((0, import_api.randomGid)());
        if (opts.onProgress) opts.onProgress({ phase: "gid-renew", code, gid: client.gid });
        continue;
      }
      if (paced < max) {
        const base = RETRY_DELAYS_MS[Math.min(paced, RETRY_DELAYS_MS.length - 1)];
        const wait = Math.round(base * (0.85 + Math.random() * 0.3));
        if (opts.rotateGid !== false) client.setGid((0, import_api.randomGid)());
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
  const fields = opts.fields || (0, import_delivery.buildDelivery)(scenario, sourceUrl, opts);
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
  import_node_fs.default.writeFileSync(outPath, buf);
  return buf.length;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RETRY_DELAYS_MS,
  deliverWithRetry,
  download,
  processVideo,
  randomGid,
  sleep
});
