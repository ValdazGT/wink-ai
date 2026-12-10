'use strict';

// Progress reporting for a cloud task.
//
// The server exposes enough to build a real ETA: the delivery response gives
// `predict_elapsed` (the estimate) and each query response gives
// `biz_performance_data.remaining_elapsed`. The app turns those into a percentage
// with `1 - remaining / predict`, which is what this module reproduces.
//
// While a task is running, `parameter` fills in with per-stage flags
// (run_hd_success, run_sr_success, ...), and `duration` accumulates the stage
// timings. When the estimate is 0 (fast tasks, some engines) the caller falls
// back to elapsed time plus those flags.

const { sleep } = require('./hd');

const STAGES = [
  ['run_hd_success', 'hd'],
  ['run_sr_success', 'sr'],
  ['run_denoise_success', 'denoise'],
  ['run_lowlight_success', 'lowlight'],
  ['run_hd_plus_success', 'hd_plus'],
  ['run_enhance_success', 'enhance'],
  ['run_slomo_success', 'slomo'],
];

const DONE = (r) => !!(r && r.media_info_list && r.media_info_list.length && r.error_code === 0);

/**
 * Turns a query response into a display-friendly progress snapshot.
 *
 * @param {object} response - The `response` object of /meitu_ai/query.
 * @param {number} [predictElapsed] - ETA from the delivery response (ms).
 * @returns {{state: string, percent: number|null, remainingMs: number|null,
 *   elapsedMs: number|null, stages: string[], done: boolean}}
 */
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

  // alg_process_time accumulates while the worker runs; created_timestamp marks
  // when the task was accepted.
  const elapsedMs = dur.alg_process_time
    ? dur.alg_process_time + (dur.waiting_time || 0)
    : null;

  const stages = STAGES.filter(([key]) => param[key] === true).map(([, label]) => label);

  let state;
  if (r.error_code === 0 && !DONE(r)) state = 'running';
  else if (DONE(r)) state = 'done';
  else if (r.error_code === 29901) state = 'queued';
  else if (r.error_code) state = 'failed';
  else state = 'unknown';

  return { state, percent, remainingMs: remaining, elapsedMs, predictMs: predict || null, stages, done: DONE(r) };
}

function formatLine(snap, n) {
  const parts = [`poll ${n}`];
  parts.push(snap.state);
  if (snap.percent != null) parts.push(`${snap.percent}%`);
  if (snap.predictMs) {
    parts.push(`eta ${Math.round(snap.predictMs / 1000)}s`);
  }
  if (snap.remainingMs) parts.push(`left ${Math.round(snap.remainingMs / 1000)}s`);
  if (snap.elapsedMs) parts.push(`alg ${Math.round(snap.elapsedMs / 1000)}s`);
  if (snap.stages.length) parts.push(`stages ${snap.stages.join('+')}`);
  return parts.join('  ');
}

/**
 * Polls a task until it finishes, reporting progress.
 *
 * @param {object} client - VesdkClient.
 * @param {string} msgId
 * @param {object} [opts]
 * @param {number} [opts.pollMs=5000]
 * @param {number} [opts.timeoutMs=900000]
 * @param {number} [opts.predictElapsed] - ETA from the delivery response.
 * @param {(snap: object, raw: object, n: number) => void} [opts.onProgress]
 * @returns {Promise<{msgId: string, result: object, raw: object, snapshots: object[]}>}
 */
async function watch(client, msgId, opts = {}) {
  const pollMs = opts.pollMs || 5000;
  const deadline = Date.now() + (opts.timeoutMs || 900000);
  const snapshots = [];
  let n = 0;

  while (Date.now() < deadline) {
    await sleep(pollMs);
    n++;
    const q = await client.query(msgId);
    let body;
    try { body = JSON.parse(q.body); } catch { continue; }
    const r = body.response || {};
    const snap = snapshot(r, opts.predictElapsed);
    snapshots.push(snap);
    if (opts.onProgress) opts.onProgress(snap, r, n);
    if (snap.done) {
      return { msgId, result: r.media_info_list[0], raw: r, snapshots };
    }
    if (r.error_code && r.error_code !== 29901 && r.error_code !== 0) {
      const err = new Error(`task failed: ${r.error_code} ${r.error_msg || ''}`);
      err.response = r;
      throw err;
    }
  }
  throw new Error('timeout waiting for result');
}

module.exports = { watch, snapshot, formatLine, STAGES };