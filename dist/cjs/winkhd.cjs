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
var winkhd_exports = {};
__export(winkhd_exports, {
  WinkHD: () => WinkHD
});
module.exports = __toCommonJS(winkhd_exports);
var import_api = require("./api.cjs");
var import_delivery = require("./delivery.cjs");
var import_upload = require("./upload.cjs");
var import_hd = require("./hd.cjs");
var import_sig = require("./sig.cjs");
var import_secrets = require("./secrets.cjs");
var settingsLib = __toESM(require("./settings.cjs"), 1);
var progress = __toESM(require("./progress.cjs"), 1);
var features = __toESM(require("./features.cjs"), 1);
var import_media = require("./media.cjs");
function isBinary(value) {
  return Buffer.isBuffer(value) || value instanceof Uint8Array || value instanceof ArrayBuffer || ArrayBuffer.isView(value);
}
function bufferFilename(info, video) {
  if (info && info.kind === "photo") return info.mime === "image/png" ? "photo.png" : "photo.jpg";
  if (info && info.kind === "video") return "video.mp4";
  return video === false ? "photo.jpg" : "video.mp4";
}
class WinkHD {
  /**
   * @param {object} [opts] - flat options (gid, token, scenario, feature, ...)
   *   and/or `settings`: true (load ./settings.json), a path, or an inline
   *   settings object with the same shape as settings.json.
   */
  constructor(opts = {}) {
    let base = {};
    if (opts.settings) {
      const loaded = typeof opts.settings === "object" ? { settings: opts.settings, path: null, found: true } : settingsLib.loadSettings(typeof opts.settings === "string" ? opts.settings : void 0);
      const errors = settingsLib.validate(loaded.settings || {});
      if (errors.length) throw new Error(`settings invalid: ${errors.join("; ")}`);
      base = settingsLib.toOpts(loaded.settings || {});
      this.settingsPath = loaded.path;
      this.settings = loaded.settings;
    }
    const rest = Object.assign({}, opts);
    delete rest.settings;
    this.opts = features.applyFeature(Object.assign({}, base, settingsLib.normalizeOptions(rest)));
    this.client = new import_api.VesdkClient(this.opts);
  }
  get gid() {
    return this.client.gid;
  }
  setGid(gid) {
    this.client.setGid(gid);
    return this;
  }
  // Signing helpers.
  sign(path, values, tsMs) {
    return (0, import_sig.sign)(path, values, this.opts.signId || void 0, tsMs);
  }
  signedParams(urlPath, params, extra) {
    return (0, import_sig.signedParams)(urlPath, params, this.opts.signId, extra);
  }
  static sign(path, values, clientId, tsMs) {
    return (0, import_sig.sign)(path, values, clientId, tsMs);
  }
  static secretFor(clientId) {
    return (0, import_secrets.secretFor)(clientId);
  }
  // Catalog and task queries.
  qualityInit() {
    return this.client.qualityInit().then(unwrap);
  }
  funcList() {
    return this.client.funcList().then(unwrap);
  }
  onlineSwitch() {
    return this.client.onlineSwitch().then(unwrap);
  }
  query(msgId) {
    return this.client.query(msgId).then(unwrap);
  }
  /** POST /meitu_ai/delivery with a raw field object. */
  delivery(fields) {
    return this.client.delivery(fields).then(unwrap);
  }
  /** Build the delivery fields for a source URL without sending anything. */
  buildDelivery(sourceUrl, opts = {}) {
    const o = this._options(opts);
    return (0, import_delivery.buildDelivery)(o.scenario || "ai_repair", sourceUrl, o);
  }
  // Upload helpers.
  upload(path, opts = {}) {
    const o = this._options(opts);
    return (0, import_upload.uploadFile)(path, Object.assign({}, opts, this._uploadOpts(path, o)));
  }
  uploadBuffer(data, opts = {}) {
    const o = this._options(opts);
    const info = (0, import_media.inspectMedia)(data);
    const filename = o.uploadFilename || opts.filename || bufferFilename(info, o.video);
    const mime = o.uploadMime || opts.mime || info && info.mime;
    const uploadOpts = Object.assign({}, opts, this._uploadOpts(filename, o, info));
    uploadOpts.filename = filename;
    if (mime) uploadOpts.mime = mime;
    else delete uploadOpts.mime;
    return (0, import_upload.uploadBuffer)(data, uploadOpts);
  }
  requestPolicy(opts = {}) {
    const o = this._options(opts);
    return (0, import_upload.requestPolicy)(Object.assign({}, opts, this._uploadOpts(opts.filename, o)));
  }
  // Orchestration.
  /**
   * Runs delivery and polls until the result is ready.
   *
   * @param {string} sourceUrl - Media URL the Meitu worker can fetch.
   * @param {object} [opts] - flat options or a settings.json-shaped object.
   * @returns {Promise<{msgId: string, fields: object, result: object, raw: object}>}
   */
  process(sourceUrl, opts = {}) {
    const o = this._options(opts);
    return (0, import_hd.processVideo)(this.client, sourceUrl, o);
  }
  /** Process an already reachable URL and optionally download the result. */
  async hd(sourceUrl, opts = {}) {
    const o = this._options(opts);
    const res = await this.process(sourceUrl, o);
    return this._maybeDownload(res, o);
  }
  /** Upload a local file, then process it. */
  async hdFile(path, opts = {}) {
    const o = this._options(opts);
    const up = await (0, import_upload.uploadFile)(path, Object.assign({}, opts, this._uploadOpts(path, o)));
    const runOpts = Object.assign({}, o, { params: this._mediaParams(path, o) });
    const res = await (0, import_hd.processVideo)(this.client, up.url, runOpts);
    res.upload = up;
    return this._maybeDownload(res, runOpts);
  }
  /** Upload an in-memory buffer, then process it. */
  async hdBuffer(data, opts = {}) {
    const o = this._options(opts);
    const up = await this.uploadBuffer(data, opts);
    const runOpts = Object.assign({}, o, { params: this._mediaParams(data, o) });
    const res = await (0, import_hd.processVideo)(this.client, up.url, runOpts);
    res.upload = up;
    return this._maybeDownload(res, runOpts);
  }
  /**
   * One-call render. `input` is a local file path, an http(s) URL, a Buffer /
   * Uint8Array, or `{ path }` / `{ url }` / `{ buffer, filename?, mime? }`.
   * `options` uses the same shape as settings.json (scenario, feature, gear,
   * params, operations, upload, output, poll_ms, ...) and may also use the
   * flat camelCase option names.
   *
   *   await hd.render('photo.jpg', { feature: 'color-enhance' });
   *   await hd.render('photo.jpg', { feature: 'super-res', gear: '4k' });
   *   await hd.render({ url }, { scenario: 'plain', type: '99' });
   *   await hd.render(bytes, { feature: 'ai-uhd' });
   */
  async render(input, options = {}) {
    const o = this._options(options);
    let source = input;
    if (isBinary(source)) return this.hdBuffer(source, options);
    if (source == null) {
      if (o.inputPath) source = { path: o.inputPath };
      else if (o.inputUrl) source = { url: o.inputUrl };
    } else if (typeof source === "string") {
      source = /^https?:\/\//i.test(source) ? { url: source } : { path: source };
    }
    if (!source || typeof source !== "object") {
      throw new Error("render expects a file path, URL, Buffer, or { path | url | buffer }");
    }
    if (source.buffer || source.data) {
      const data = source.buffer || source.data;
      if (!isBinary(data)) throw new Error("render source buffer must be a Buffer or Uint8Array");
      const extra = {};
      if (source.filename) extra.uploadFilename = String(source.filename);
      if (source.mime) extra.uploadMime = String(source.mime);
      return this.hdBuffer(data, Object.assign({}, extra, options));
    }
    if (source.path) return this.hdFile(source.path, o);
    if (source.url) return this.hd(source.url, o);
    throw new Error("render source needs path, url, or buffer");
  }
  download(url, outPath) {
    return (0, import_hd.download)(url, outPath);
  }
  /**
   * Polls an existing task and reports progress.
   *
   * @param {string} msgId
   * @param {object} [opts] - pollMs, timeoutMs, predictElapsed, onProgress.
   */
  progress(msgId, opts = {}) {
    const o = this._options(opts);
    return progress.watch(this.client, msgId, Object.assign({
      pollMs: o.pollMs,
      timeoutMs: o.timeoutMs
    }, opts));
  }
  /** Turns a /meitu_ai/query response into a progress snapshot. */
  static snapshot(response, predictElapsed) {
    return progress.snapshot(response, predictElapsed);
  }
  // Internal helpers.
  _options(opts = {}) {
    const merged = Object.assign({}, this.opts, settingsLib.normalizeOptions(opts));
    return features.applyFeature(merged);
  }
  // Media fields (width/height/size and timing) are read from the local file
  // when a plain/feature delivery runs; explicit params win over measured ones.
  _mediaParams(source, o) {
    const params = Object.assign({}, o.params || {});
    let info = null;
    try {
      info = (0, import_media.inspectMedia)(source);
    } catch {
      info = null;
    }
    const kind = info && info.kind ? info.kind : o.video ? "video" : "photo";
    const mf = (0, import_media.mediaFields)(source, kind);
    for (const [k, v] of Object.entries(mf)) if (params[k] == null) params[k] = v;
    return params;
  }
  _uploadOpts(file, o, info) {
    const name = o.uploadFilename || (file ? String(file).split("/").pop() : bufferFilename(info, o.video));
    const mime = o.uploadMime || info && info.mime || void 0;
    const want = info && info.kind === "photo" ? "vesdk-wink-photo" : info && info.kind === "video" ? "vesdk-wink-video" : (0, import_upload.defaultUploadType)(name || file, o.video);
    const kind = (t) => /photo/i.test(String(t)) ? "photo" : "video";
    const type = o.uploadType && kind(o.uploadType) === kind(want) ? o.uploadType : want;
    const opts = {
      type,
      provider: o.uploadProvider,
      appVersion: o.appVersion,
      useOss: o.uploadProvider === "oss",
      filename: name
    };
    if (mime) opts.mime = mime;
    return opts;
  }
  async _maybeDownload(res, o) {
    const want = o.download !== false;
    if (want && o.out && res && res.result && res.result.media_data) {
      const bytes = await (0, import_hd.download)(res.result.media_data, o.out);
      return Object.assign({}, res, { saved: o.out, bytes });
    }
    return res;
  }
}
function unwrap(r) {
  let json;
  try {
    json = JSON.parse(r.body);
  } catch {
    json = r.body;
  }
  return Object.assign({}, r, { json });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WinkHD
});
