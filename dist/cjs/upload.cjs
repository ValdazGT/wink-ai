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
var upload_exports = {};
__export(upload_exports, {
  MODULE: () => MODULE,
  PHOTO_TYPE: () => PHOTO_TYPE,
  UPLOAD_SIGN_ID: () => UPLOAD_SIGN_ID,
  VIDEO_TYPE: () => VIDEO_TYPE,
  defaultSuffix: () => defaultSuffix,
  defaultUploadType: () => defaultUploadType,
  guessMime: () => guessMime,
  isPhotoFile: () => isPhotoFile,
  isVideoFile: () => isVideoFile,
  requestPolicy: () => requestPolicy,
  uploadBuffer: () => uploadBuffer,
  uploadFile: () => uploadFile
});
module.exports = __toCommonJS(upload_exports);
var import_node_crypto = __toESM(require("node:crypto"), 1);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_sig = require("./sig.cjs");
const STRATEGY_HOSTS = [
  "https://strategy.app.meitudata.com/",
  "https://strategy-secondary.app.meituyun.com/"
];
const UPLOAD_SIGN_ID = "6184556760494309377";
const MODULE = "vesdk";
const VIDEO_TYPE = "vesdk-wink-video";
const PHOTO_TYPE = "vesdk-wink-photo";
const VIDEO_EXT = /^.*\.(mp4|mov|m4v|webm|mkv|avi|flv|3gp|3g2|ts|mts|m2ts|wmv|gif)$/i;
const PHOTO_EXT = /^.*\.(jpg|jpeg|png|webp|bmp|heic|heif|tif|tiff|avif)$/i;
function isPhotoFile(file) {
  return !!file && PHOTO_EXT.test(String(file));
}
function isVideoFile(file) {
  return !!file && VIDEO_EXT.test(String(file));
}
function defaultUploadType(file, video) {
  if (video === false) return PHOTO_TYPE;
  if (video === true && !isPhotoFile(file)) return VIDEO_TYPE;
  if (isPhotoFile(file)) return PHOTO_TYPE;
  if (isVideoFile(file)) return VIDEO_TYPE;
  return VIDEO_TYPE;
}
function defaultSuffix(file, type) {
  const m = file && String(file).match(/\.([A-Za-z0-9]+)$/);
  if (m) return m[1].toLowerCase();
  return type === PHOTO_TYPE ? "jpg" : "mp4";
}
function guessMime(file) {
  return /^.*\.(jpg|jpeg)$/i.test(String(file)) ? "image/jpeg" : /^.*\.png$/i.test(String(file)) ? "image/png" : /^.*\.webp$/i.test(String(file)) ? "image/webp" : /^.*\.(mov)$/i.test(String(file)) ? "video/quicktime" : /^.*\.(webm)$/i.test(String(file)) ? "video/webm" : /^.*\.(mp4|m4v)$/i.test(String(file)) ? "video/mp4" : "application/octet-stream";
}
function multipart(fields, fileField, filename, mime, data) {
  const boundary = "----wink" + import_node_crypto.default.randomBytes(12).toString("hex");
  const parts = [];
  for (const [k, v] of Object.entries(fields)) {
    parts.push(Buffer.from(
      `--${boundary}\r
Content-Disposition: form-data; name="${k}"\r
\r
${v}\r
`
    ));
  }
  parts.push(Buffer.from(
    `--${boundary}\r
Content-Disposition: form-data; name="${fileField}"; filename="${filename}"\r
Content-Type: ${mime}\r
\r
`
  ));
  parts.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
  parts.push(Buffer.from(`\r
--${boundary}--\r
`));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}
async function requestPolicy(opts = {}) {
  const type = opts.type || VIDEO_TYPE;
  const file = opts.filename;
  const params = [
    ["app", MODULE],
    ["type", type],
    ["count", "1"],
    ["version", "1.2.0.9"],
    ["app_version", opts.appVersion || "3.22.5"],
    ["support_s3_upload", "true"],
    ["suffix", opts.suffix == null ? defaultSuffix(file, type) : opts.suffix],
    ["platform", "android"]
  ];
  const values = params.map(([, v]) => String(v));
  if (opts.accessToken) values.push(opts.accessToken);
  const { sig, sigTime, sigVersion } = (0, import_sig.sign)("upload/policy", values, UPLOAD_SIGN_ID);
  const qs = new URLSearchParams(params.concat([["sig", sig], ["sigTime", sigTime], ["sigVersion", sigVersion]])).toString();
  const hosts = opts.host ? [opts.host] : STRATEGY_HOSTS;
  let lastErr;
  for (const h of hosts) {
    try {
      const res = await fetch(h + "upload/policy?" + qs, { headers: { "User-Agent": "okhttp/4.12.0" } });
      const text = await res.text();
      const json = JSON.parse(text);
      if (Array.isArray(json) && json[0]) return json[0];
      lastErr = new Error("upload/policy: " + text);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("upload/policy failed");
}
async function uploadBuffer(data, opts = {}) {
  const policy = await requestPolicy(opts);
  const order = policy.order || ["qiniu"];
  const results = [];
  if (order.includes("qiniu") && policy.qiniu && opts.useOss !== true) {
    const qi = policy.qiniu;
    const { body, contentType } = multipart(
      { token: qi.token, key: qi.key },
      "file",
      opts.filename || "video.mp4",
      opts.mime || guessMime(opts.filename),
      data
    );
    const res = await fetch((qi.url || "https://up-qagw.meitudata.com") + "/", {
      method: "POST",
      headers: { "Content-Type": contentType, "User-Agent": "okhttp/4.12.0" },
      body
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
    if (json.url) return { url: json.url, storage: "qiniu", policy, response: json };
    results.push({ storage: "qiniu", status: res.status, response: json });
    throw new Error("qiniu upload failed: " + JSON.stringify(json).slice(0, 300));
  }
  const oss = policy.oss;
  if (oss && oss.credentials) {
    const date = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const dateShort = date.slice(0, 8);
    const host = (oss.url || "https://upload.meitudata.com").replace(/^https?:\/\//, "");
    const key = oss.key;
    const contentMd5 = import_node_crypto.default.createHash("md5").update(data).digest("base64");
    const scope = `${dateShort}/${oss.region}/oss/aliyun_v4_request`;
    const canonicalHeaders = `content-md5:${contentMd5}
host:${host}
x-oss-date:${date}
x-oss-security-token:${oss.credentials.session_token}
`;
    const signedHeaders = "content-md5;host;x-oss-date;x-oss-security-token";
    const canonicalRequest = [
      "PUT",
      "/" + key,
      "",
      canonicalHeaders,
      signedHeaders,
      import_node_crypto.default.createHash("sha256").update(data).digest("hex")
    ].join("\n");
    const stringToSign = [
      "OSS4-HMAC-SHA256",
      date,
      scope,
      import_node_crypto.default.createHash("sha256").update(canonicalRequest).digest("hex")
    ].join("\n");
    const hmac = (k, s) => import_node_crypto.default.createHmac("sha256", k).update(s).digest();
    const signingKey = hmac(hmac(hmac(hmac("aliyun_v4" + oss.credentials.secret_key, dateShort), oss.region), "oss"), "aliyun_v4_request");
    const signature = import_node_crypto.default.createHmac("sha256", signingKey).update(stringToSign).digest("hex");
    const authorization = `OSS4-HMAC-SHA256 Credential=${oss.credentials.access_key}/${scope}, Signature=${signature}`;
    const res = await fetch(`https://${host}/${key}`, {
      method: "PUT",
      headers: {
        "Content-MD5": contentMd5,
        "x-oss-date": date,
        "x-oss-security-token": oss.credentials.session_token,
        "x-oss-content-sha256": "UNSIGNED-PAYLOAD",
        "Authorization": authorization
      },
      body: data
    });
    const text = await res.text();
    results.push({ storage: "oss", status: res.status, response: text.slice(0, 300) });
    if (res.ok) return { url: oss.access_url || `https://${host}/${key}`, storage: "oss", policy, response: text };
    throw new Error("oss upload failed: HTTP " + res.status + " " + text.slice(0, 300));
  }
  throw new Error("no upload provider available: " + JSON.stringify(order));
}
async function uploadFile(path, opts = {}) {
  return uploadBuffer(import_node_fs.default.readFileSync(path), opts);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MODULE,
  PHOTO_TYPE,
  UPLOAD_SIGN_ID,
  VIDEO_TYPE,
  defaultSuffix,
  defaultUploadType,
  guessMime,
  isPhotoFile,
  isVideoFile,
  requestPolicy,
  uploadBuffer,
  uploadFile
});
