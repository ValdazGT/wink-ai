var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var progress_exports = {};
__export(progress_exports, {
  STAGES: () => STAGES,
  formatLine: () => formatLine,
  snapshot: () => snapshot,
  watch: () => watch
});
module.exports = __toCommonJS(progress_exports);
var import_hd = require("./hd.cjs");
const STAGES = [
  ["run_hd_success", "hd"],
  ["run_sr_success", "sr"],
  ["run_denoise_success", "denoise"],
  ["run_lowlight_success", "lowlight"],
  ["run_hd_plus_success", "hd_plus"],
  ["run_enhance_success", "enhance"],
  ["run_slomo_success", "slomo"]
];
const DONE = (r) => !!(r && r.media_info_list && r.media_info_list.length && r.error_code === 0);
function snapshot(response, predictElapsed) {
  const r = response || {};
  const biz = r.biz_performance_data || {};
  const dur = r.duration || {};
  const param = r.parameter || {};
  const predict = biz.predict_elapsed || predictElapsed || 0;
  const remaining = biz.remaining_elapsed == null ? null : biz.remaining_elapsed;
  let percent = null;
  if (predict > 0 && remaining != null) {
    percent = Math.max(0, Math.min(100, Math.round((1 - remaining / predict) * 100)));
  }
  const elapsedMs = dur.alg_process_time ? dur.alg_process_time + (dur.waiting_time || 0) : null;
  const stages = STAGES.filter(([key]) => param[key] === true).map(([, label]) => label);
  let state;
  if (r.error_code === 0 && !DONE(r)) state = "running";
  else if (DONE(r)) state = "done";
  else if (r.error_code === 29901) state = "queued";
  else if (r.error_code) state = "failed";
  else state = "unknown";
  return { state, percent, remainingMs: remaining, elapsedMs, predictMs: predict || null, stages, done: DONE(r) };
}
function formatLine(snap, n) {
  const parts = [`poll ${n}`];
  parts.push(snap.state);
  if (snap.percent != null) parts.push(`${snap.percent}%`);
  if (snap.predictMs) {
    parts.push(`eta ${Math.round(snap.predictMs / 1e3)}s`);
  }
  if (snap.remainingMs) parts.push(`left ${Math.round(snap.remainingMs / 1e3)}s`);
  if (snap.elapsedMs) parts.push(`alg ${Math.round(snap.elapsedMs / 1e3)}s`);
  if (snap.stages.length) parts.push(`stages ${snap.stages.join("+")}`);
  return parts.join(" ");
}
async function watch(client, msgId, opts = {}) {
  const pollMs = opts.pollMs || 5e3;
  const deadline = Date.now() + (opts.timeoutMs || 9e5);
  const snapshots = [];
  let n = 0;
  while (Date.now() < deadline) {
    await (0, import_hd.sleep)(pollMs);
    n++;
    const q = await client.query(msgId);
    let body;
    try {
      body = JSON.parse(q.body);
    } catch {
      continue;
    }
    const r = body.response || {};
    const snap = snapshot(r, opts.predictElapsed);
    snapshots.push(snap);
    if (opts.onProgress) opts.onProgress(snap, r, n);
    if (snap.done) {
      return { msgId, result: r.media_info_list[0], raw: r, snapshots };
    }
    if (r.error_code && r.error_code !== 29901 && r.error_code !== 0) {
      const err = new Error(`task failed: ${r.error_code} ${r.error_msg || ""}`);
      err.response = r;
      throw err;
    }
  }
  throw new Error("timeout waiting for result");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  STAGES,
  formatLine,
  snapshot,
  watch
});
