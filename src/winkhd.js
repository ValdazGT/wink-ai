'use strict';

// High level facade.
//
//   const { WinkHD } = require('wink-hd');
//   const hd = new WinkHD({ gid: '1234567890' });
//   const res = await hd.hdFile('video.mp4', { out: 'out.mp4' });
//
// Lower level pieces are exposed as methods: upload, process, delivery, query,
// download, sign.

const { VesdkClient } = require('./api');
const { buildDelivery, buildOperations } = require('./delivery');
const { uploadFile, uploadBuffer, requestPolicy } = require('./upload');
const { processVideo, download, randomGid, deliverWithRetry } = require('./hd');
const { sign, signedParams, pathOf } = require('./sig');
const { secretFor, SECRETS, SIG_VERSION } = require('./secrets');
const settingsLib = require('./settings');
const progress = require('./progress');

class WinkHD {
  /**
   * @param {object} [opts] - VesdkClient options (gid, token, clientId, signId,
   *   base, timeout) plus render/poll/upload defaults (scenario, video,
   *   operations, openDegree, type, mediaInfo, j420Trans, uploadType,
   *   uploadProvider, appVersion, pollMs, timeoutMs, retries, download, out).
   *   Pass `{ settings: true }` to load ./settings.json first.
   */
  constructor(opts = {}) {
    let base = {};
    if (opts.settings) {
      const { settings, path } = settingsLib.loadSettings(
        typeof opts.settings === 'string' ? opts.settings : undefined);
      const errors = settingsLib.validate(settings);
      if (errors.length) throw new Error(`settings.json invalid: ${errors.join('; ')}`);
      base = settingsLib.toOpts(settings);
      this.settingsPath = path;
    }
    this.opts = Object.assign({}, base, opts);
    this.client = new VesdkClient(this.opts);
  }

  get gid() { return this.client.gid; }
  setGid(gid) { this.client.setGid(gid); return this; }

  // Low level passthroughs.

  sign(path, values, tsMs) { return sign(path, values, this.opts.signId || undefined, tsMs); }
  signedParams(urlPath, params, extra) { return signedParams(urlPath, params, this.opts.signId, extra); }
  static sign(path, values, clientId, tsMs) { return sign(path, values, clientId, tsMs); }
  static secretFor(clientId) { return secretFor(clientId); }

  qualityInit() { return this.client.qualityInit().then(unwrap); }
  funcList() { return this.client.funcList().then(unwrap); }
  onlineSwitch() { return this.client.onlineSwitch().then(unwrap); }
  query(msgId) { return this.client.query(msgId).then(unwrap); }

  /** POST /meitu_ai/delivery with a raw field object. */
  delivery(fields) {
    return this.client.delivery(fields).then(unwrap);
  }

  /** Build the delivery fields for a source URL without sending anything. */
  buildDelivery(sourceUrl, opts = {}) {
    return buildDelivery(opts.scenario || this.opts.scenario || 'ai_repair', sourceUrl,
      Object.assign({}, this._renderOpts(), opts));
  }

  // Upload helpers.

  upload(path, opts = {}) { return uploadFile(path, this._uploadOpts(path, opts)); }
  uploadBuffer(data, opts = {}) { return uploadBuffer(data, this._uploadOpts(opts.filename, opts)); }
  requestPolicy(opts = {}) { return requestPolicy(this._uploadOpts(null, opts)); }

  // Orchestration.

  /**
   * Runs delivery and polls until the result is ready.
   *
   * @param {string} sourceUrl - Media URL the Meitu worker can fetch.
   * @param {object} [opts]
   * @returns {Promise<object>} { msgId, fields, result, raw }
   */
  process(sourceUrl, opts = {}) {
    return processVideo(this.client, sourceUrl, Object.assign({}, this._renderOpts(), {
      pollMs: this.opts.pollMs, timeoutMs: this.opts.timeoutMs,
      retries: this.opts.retries, rotateGid: this.opts.rotateGid,
    }, opts));
  }

  /** Convenience: process an already reachable URL and (optionally) download it. */
  async hd(sourceUrl, opts = {}) {
    const res = await this.process(sourceUrl, opts);
    return this._maybeDownload(res, opts);
  }

  /** Upload a local file, then process it. */
  async hdFile(path, opts = {}) {
    const up = await this.upload(path, opts);
    const res = await this.process(up.url, opts);
    res.upload = up;
    return this._maybeDownload(res, opts);
  }

  download(url, outPath) { return download(url, outPath); }

  /**
   * Polls an existing task and reports progress. Useful to resume watching a
   * msg_id produced elsewhere.
   *
   * @param {string} msgId
   * @param {object} [opts] - pollMs, timeoutMs, predictElapsed, onProgress.
   * @returns {Promise<{msgId: string, result: object, raw: object, snapshots: object[]}>}
   */
  progress(msgId, opts = {}) {
    return progress.watch(this.client, msgId, Object.assign({
      pollMs: this.opts.pollMs, timeoutMs: this.opts.timeoutMs,
    }, opts));
  }

  /** Turns a /meitu_ai/query response into a progress snapshot. */
  static snapshot(response, predictElapsed) { return progress.snapshot(response, predictElapsed); }

  // Internal helpers below this point.

  _renderOpts() {
    const o = this.opts;
    return {
      scenario: o.scenario, video: o.video, operations: o.operations,
      level: o.level, openDegree: o.openDegree, type: o.type,
      mediaInfo: o.mediaInfo, j420Trans: o.j420Trans,
    };
  }

  _uploadOpts(file, overrides = {}) {
    const o = this.opts;
    const upload = require('./upload');
    const want = upload.defaultUploadType(file, o.video);
    const kind = (t) => (/photo/i.test(String(t)) ? 'photo' : 'video');
    const type = (o.uploadType && kind(o.uploadType) === kind(want)) ? o.uploadType : want;
    return Object.assign({
      type,
      provider: o.uploadProvider,
      appVersion: o.appVersion,
      useOss: o.uploadProvider === 'oss',
      filename: o.uploadFilename || (file ? String(file).split('/').pop() : undefined),
      mime: o.uploadMime,
    }, overrides);
  }

  async _maybeDownload(res, opts) {
    const wantDownload = opts.download == null ? this.opts.download !== false : opts.download !== false;
    const out = opts.out || this.opts.out;
    if (wantDownload && out && res && res.result && res.result.media_data) {
      const bytes = await download(res.result.media_data, out);
      return Object.assign({}, res, { saved: out, bytes });
    }
    return res;
  }
}

// Parses the response body while keeping the HTTP status available.
function unwrap(r) {
  let json;
  try { json = JSON.parse(r.body); } catch { json = r.body; }
  return Object.assign({}, r, { json });
}

module.exports = { WinkHD };
