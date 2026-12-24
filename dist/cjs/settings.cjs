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
var settings_exports = {};
__export(settings_exports, {
  DEFAULT_PATH: () => DEFAULT_PATH,
  FEATURES: () => import_features.FEATURES,
  LEVEL_RANGE: () => LEVEL_RANGE,
  OPERATION_KINDS: () => OPERATION_KINDS,
  SCENARIOS: () => SCENARIOS,
  UPLOAD_PROVIDERS: () => UPLOAD_PROVIDERS,
  UPLOAD_TYPES: () => UPLOAD_TYPES,
  loadSettings: () => loadSettings,
  normalizeOptions: () => normalizeOptions,
  parseJsonc: () => parseJsonc,
  parseParams: () => parseParams,
  stripComments: () => stripComments,
  toOpts: () => toOpts,
  validate: () => validate
});
module.exports = __toCommonJS(settings_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_node_url = require("node:url");
var import_features = require("./features.cjs");
const import_meta = {};
const HERE = (() => {
  if (typeof __dirname === "string") return __dirname;
  try {
    return import_node_path.default.dirname((0, import_node_url.fileURLToPath)(import_meta.url));
  } catch {
    return process.cwd();
  }
})();
const DEFAULT_PATH = import_node_path.default.resolve(HERE, "..", "settings.json");
function stripComments(src) {
  let out = "";
  let i = 0;
  let inStr = false;
  let inLineComment = false;
  let inBlockComment = false;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (inLineComment) {
      if (c === "\n") {
        inLineComment = false;
        out += c;
      }
      i++;
      continue;
    }
    if (inBlockComment) {
      if (c === "*" && n === "/") {
        inBlockComment = false;
        i += 2;
        continue;
      }
      i++;
      continue;
    }
    if (inStr) {
      out += c;
      if (c === "\\") {
        out += n || "";
        i += 2;
        continue;
      }
      if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') {
      inStr = true;
      out += c;
      i++;
      continue;
    }
    if (c === "/" && n === "/") {
      inLineComment = true;
      i += 2;
      continue;
    }
    if (c === "/" && n === "*") {
      inBlockComment = true;
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}
function parseJsonc(src) {
  return JSON.parse(stripComments(src).replace(/,(\s*[}\]])/g, "$1"));
}
function loadSettings(file) {
  const p = file || DEFAULT_PATH;
  if (!import_node_fs.default.existsSync(p)) return { settings: {}, path: p, found: false };
  const raw = import_node_fs.default.readFileSync(p, "utf8");
  return { settings: parseJsonc(raw), path: p, found: true };
}
const OPERATION_KINDS = ["quality", "super", "denoise", "color", "night", "frames", "shake"];
const LEVEL_RANGE = {
  quality: [1, 4],
  super: [1, 3],
  denoise: [1, 3],
  color: [1, 1],
  night: [1, 2],
  frames: [1, 1],
  shake: [1, 3]
};
const SCENARIOS = ["ai_repair", "pro", "quality_hd", "plain"];
const UPLOAD_TYPES = ["vesdk-wink-video", "vesdk-wink-photo", "vesdk-video", "vesdk-photo"];
const UPLOAD_PROVIDERS = ["qiniu", "oss"];
function parseParams(value) {
  if (value == null || value === "") return void 0;
  if (typeof value === "object" && !Array.isArray(value)) {
    const out2 = {};
    for (const [k, v] of Object.entries(value)) if (v != null) out2[k] = String(v);
    return out2;
  }
  const out = {};
  const items = Array.isArray(value) ? value : String(value).split(",");
  for (const item of items) {
    if (Array.isArray(item)) {
      if (item[0] != null) out[String(item[0]).trim()] = String(item[1] == null ? "" : item[1]);
      continue;
    }
    const raw = String(item);
    const sep = raw.search(/[:=]/);
    if (sep < 0) continue;
    out[raw.slice(0, sep).trim()] = raw.slice(sep + 1).trim();
  }
  return out;
}
function validate(settings) {
  const errors = [];
  if (settings.scenario != null && !SCENARIOS.includes(settings.scenario)) {
    errors.push(`scenario must be one of ${SCENARIOS.join(" | ")}`);
  }
  if (settings.feature != null && String(settings.feature) !== "") {
    try {
      (0, import_features.resolveFeature)(String(settings.feature), { gear: settings.gear || void 0 });
    } catch (e) {
      errors.push(e.message);
    }
  }
  if (settings.operations != null) {
    if (!Array.isArray(settings.operations)) errors.push("operations must be an array");
    else {
      for (const op of settings.operations) {
        const kind = Array.isArray(op) ? op[0] : op && op.kind;
        const level = Array.isArray(op) ? op[1] : op && op.level;
        if (!OPERATION_KINDS.includes(kind)) {
          errors.push(`operations[].kind must be one of ${OPERATION_KINDS.join(" | ")} (got ${JSON.stringify(kind)})`);
          continue;
        }
        const [lo, hi] = LEVEL_RANGE[kind];
        const lvl = level == null ? 1 : Number(level);
        if (!Number.isInteger(lvl) || lvl < lo || lvl > hi) {
          errors.push(`operations[].level for "${kind}" must be ${lo}..${hi} (got ${JSON.stringify(level)})`);
        }
      }
    }
  }
  if (settings.video != null && typeof settings.video !== "boolean") errors.push("video must be true or false");
  if (settings.open_degree != null && (!Number.isInteger(settings.open_degree) || settings.open_degree < 0 || settings.open_degree > 100)) {
    errors.push("open_degree must be null or 0..100");
  }
  if (settings.upload) {
    if (settings.upload.type && !UPLOAD_TYPES.includes(settings.upload.type)) {
      errors.push(`upload.type must be empty or one of ${UPLOAD_TYPES.join(" | ")}`);
    }
    if (settings.upload.provider && !UPLOAD_PROVIDERS.includes(settings.upload.provider)) {
      errors.push(`upload.provider must be one of ${UPLOAD_PROVIDERS.join(" | ")}`);
    }
  }
  for (const k of ["poll_ms", "timeout_ms", "retries", "j420_trans"]) {
    if (settings[k] != null && !Number.isInteger(Number(settings[k]))) errors.push(`${k} must be an integer`);
  }
  if (settings.gid != null && String(settings.gid) !== "" && !/^\d+$/.test(String(settings.gid))) {
    errors.push(`gid must be a numeric string (got ${JSON.stringify(settings.gid)}) - the server rejects non-numeric ids`);
  }
  return errors;
}
function toOpts(settings) {
  const s = settings || {};
  const up = s.upload || {};
  const opts = {};
  if (s.scenario != null) opts.scenario = s.scenario;
  if (s.feature != null && String(s.feature) !== "") opts.feature = String(s.feature);
  if (s.gear != null && String(s.gear) !== "") opts.gear = String(s.gear);
  if (s.params != null) opts.params = parseParams(s.params);
  if (s.video != null) opts.video = s.video;
  if (Array.isArray(s.operations)) {
    opts.operations = s.operations.map((o) => Array.isArray(o) ? [String(o[0]), Number(o[1] == null ? 1 : o[1])] : [o.kind, Number(o.level == null ? 1 : o.level)]);
  }
  if (s.open_degree != null) opts.openDegree = Number(s.open_degree);
  if (s.type != null) opts.type = String(s.type);
  if (s.media_info != null) opts.mediaInfo = s.media_info;
  if (s.j420_trans != null) opts.j420Trans = String(s.j420_trans);
  if (s.client_id != null) opts.clientId = String(s.client_id);
  if (s.sign_id != null) opts.signId = String(s.sign_id);
  if (s.token != null) opts.token = s.token;
  if (s.gid != null) opts.gid = String(s.gid);
  if (s.gid_auto_rotate != null) opts.rotateGid = s.gid_auto_rotate !== false;
  if (s.poll_ms != null) opts.pollMs = Number(s.poll_ms);
  if (s.timeout_ms != null) opts.timeoutMs = Number(s.timeout_ms);
  if (s.retries != null) opts.retries = Number(s.retries);
  if (up.type) opts.uploadType = up.type;
  if (up.provider != null) opts.uploadProvider = up.provider;
  if (up.app_version != null) opts.appVersion = up.app_version;
  if (up.filename) opts.uploadFilename = up.filename;
  if (up.mime) opts.uploadMime = up.mime;
  if (s.input && s.input.path) opts.inputPath = s.input.path;
  if (s.input && s.input.url) opts.inputUrl = s.input.url;
  if (s.output) {
    if (s.output.download != null) opts.download = s.output.download !== false;
    if (s.output.file) opts.out = s.output.file;
  }
  return opts;
}
const PASSTHROUGH = [
  "base",
  "clientId",
  "signId",
  "token",
  "gid",
  "timeout",
  "scenario",
  "video",
  "level",
  "openDegree",
  "type",
  "mediaInfo",
  "j420Trans",
  "uploadType",
  "uploadProvider",
  "appVersion",
  "uploadFilename",
  "uploadMime",
  "pollMs",
  "timeoutMs",
  "retries",
  "rotateGid",
  "inputPath",
  "inputUrl",
  "download",
  "out",
  "predictElapsed",
  "feature",
  "gear",
  "fields",
  "onProgress",
  "useOss",
  "skipUpload",
  "filename",
  "mime"
];
function normalizeOptions(options = {}) {
  const src = options || {};
  const out = toOpts(src);
  for (const k of PASSTHROUGH) if (src[k] !== void 0) out[k] = src[k];
  if (src.filename != null) out.uploadFilename = String(src.filename);
  if (src.mime != null) out.uploadMime = String(src.mime);
  if (src.params !== void 0) out.params = parseParams(src.params);
  return out;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_PATH,
  FEATURES,
  LEVEL_RANGE,
  OPERATION_KINDS,
  SCENARIOS,
  UPLOAD_PROVIDERS,
  UPLOAD_TYPES,
  loadSettings,
  normalizeOptions,
  parseJsonc,
  parseParams,
  stripComments,
  toOpts,
  validate
});
