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
var index_exports = {};
__export(index_exports, {
  ALIASES: () => import_features.ALIASES,
  DEFAULT_BASE: () => import_api.DEFAULT_BASE,
  DEFAULT_SETTINGS_PATH: () => import_settings.DEFAULT_PATH,
  FEATURES: () => import_features.FEATURES,
  LEVEL_POLLING: () => import_delivery.LEVEL_POLLING,
  LEVEL_RANGE: () => import_settings.LEVEL_RANGE,
  MODULE: () => import_upload.MODULE,
  OPERATION_KINDS: () => import_settings.OPERATION_KINDS,
  OPERATION_TYPE: () => import_delivery.OPERATION_TYPE,
  PHOTO_TYPE: () => import_upload.PHOTO_TYPE,
  SCENARIOS: () => import_settings.SCENARIOS,
  SECRETS: () => import_secrets.SECRETS,
  SIGN_ID: () => import_api.SIGN_ID,
  SIG_VERSION: () => import_secrets.SIG_VERSION,
  STAGES: () => import_progress.STAGES,
  UPLOAD_PROVIDERS: () => import_settings.UPLOAD_PROVIDERS,
  UPLOAD_SIGN_ID: () => import_upload.UPLOAD_SIGN_ID,
  UPLOAD_TYPES: () => import_settings.UPLOAD_TYPES,
  VIDEO_TYPE: () => import_upload.VIDEO_TYPE,
  VesdkClient: () => import_api.VesdkClient,
  WEB_CLIENT_ID: () => import_api.WEB_CLIENT_ID,
  WinkHD: () => import_winkhd.WinkHD,
  applyFeature: () => import_features.applyFeature,
  buildDelivery: () => import_delivery.buildDelivery,
  buildOperations: () => import_delivery.buildOperations,
  create: () => create,
  default: () => index_default,
  defaultSuffix: () => import_upload.defaultSuffix,
  defaultUploadType: () => import_upload.defaultUploadType,
  deliverWithRetry: () => import_hd.deliverWithRetry,
  download: () => import_hd.download,
  featureList: () => import_features.featureList,
  formatLine: () => import_progress.formatLine,
  formatProgress: () => import_progress.formatLine,
  guessMime: () => import_upload.guessMime,
  inspectMedia: () => import_media.inspectMedia,
  isPhotoFile: () => import_upload.isPhotoFile,
  isVideoFile: () => import_upload.isVideoFile,
  loadSettings: () => import_settings.loadSettings,
  md5NibbleSwapHex: () => import_sig.md5NibbleSwapHex,
  mediaFields: () => import_media.mediaFields,
  mintGid: () => import_gid.mintGid,
  normalizeOptions: () => import_settings.normalizeOptions,
  parseJsonc: () => import_settings.parseJsonc,
  parseParams: () => import_settings.parseParams,
  pathOf: () => import_sig.pathOf,
  processVideo: () => import_hd.processVideo,
  progressSnapshot: () => import_progress.snapshot,
  randomGid: () => import_hd.randomGid,
  refreshGid: () => import_gid.refreshGid,
  refreshGidPayload: () => import_gid.refreshGidPayload,
  render: () => render,
  requestPolicy: () => import_upload.requestPolicy,
  resolveFeature: () => import_features.resolveFeature,
  secretFor: () => import_secrets.secretFor,
  sign: () => import_sig.sign,
  signedParams: () => import_sig.signedParams,
  sleep: () => import_hd.sleep,
  snapshot: () => import_progress.snapshot,
  stripComments: () => import_settings.stripComments,
  toOpts: () => import_settings.toOpts,
  uploadBuffer: () => import_upload.uploadBuffer,
  uploadFile: () => import_upload.uploadFile,
  validateSettings: () => import_settings.validate,
  watch: () => import_progress.watch
});
module.exports = __toCommonJS(index_exports);
var import_winkhd = require("./winkhd.cjs");
var import_api = require("./api.cjs");
var import_sig = require("./sig.cjs");
var import_secrets = require("./secrets.cjs");
var import_delivery = require("./delivery.cjs");
var import_hd = require("./hd.cjs");
var import_features = require("./features.cjs");
var import_media = require("./media.cjs");
var upload = __toESM(require("./upload.cjs"), 1);
var settings = __toESM(require("./settings.cjs"), 1);
var progress = __toESM(require("./progress.cjs"), 1);
var import_upload = require("./upload.cjs");
var import_progress = require("./progress.cjs");
var import_gid = require("./gid.cjs");
var import_settings = require("./settings.cjs");
const create = (opts) => new import_winkhd.WinkHD(opts);
async function render(input, options = {}) {
  const hd = new import_winkhd.WinkHD();
  return hd.render(input, options);
}
var index_default = {
  WinkHD: import_winkhd.WinkHD,
  create,
  render,
  VesdkClient: import_api.VesdkClient,
  DEFAULT_BASE: import_api.DEFAULT_BASE,
  SIGN_ID: import_api.SIGN_ID,
  WEB_CLIENT_ID: import_api.WEB_CLIENT_ID,
  sign: import_sig.sign,
  signedParams: import_sig.signedParams,
  pathOf: import_sig.pathOf,
  md5NibbleSwapHex: import_sig.md5NibbleSwapHex,
  secretFor: import_secrets.secretFor,
  SECRETS: import_secrets.SECRETS,
  SIG_VERSION: import_secrets.SIG_VERSION,
  buildDelivery: import_delivery.buildDelivery,
  buildOperations: import_delivery.buildOperations,
  OPERATION_TYPE: import_delivery.OPERATION_TYPE,
  LEVEL_POLLING: import_delivery.LEVEL_POLLING,
  FEATURES: import_features.FEATURES,
  ALIASES: import_features.ALIASES,
  resolveFeature: import_features.resolveFeature,
  applyFeature: import_features.applyFeature,
  featureList: import_features.featureList,
  inspectMedia: import_media.inspectMedia,
  mediaFields: import_media.mediaFields,
  requestPolicy: upload.requestPolicy,
  uploadBuffer: upload.uploadBuffer,
  uploadFile: upload.uploadFile,
  defaultUploadType: upload.defaultUploadType,
  defaultSuffix: upload.defaultSuffix,
  guessMime: upload.guessMime,
  isPhotoFile: upload.isPhotoFile,
  isVideoFile: upload.isVideoFile,
  VIDEO_TYPE: upload.VIDEO_TYPE,
  PHOTO_TYPE: upload.PHOTO_TYPE,
  MODULE: upload.MODULE,
  UPLOAD_SIGN_ID: upload.UPLOAD_SIGN_ID,
  processVideo: import_hd.processVideo,
  download: import_hd.download,
  randomGid: import_hd.randomGid,
  deliverWithRetry: import_hd.deliverWithRetry,
  sleep: import_hd.sleep,
  watch: progress.watch,
  snapshot: progress.snapshot,
  formatLine: progress.formatLine,
  STAGES: progress.STAGES,
  progressSnapshot: progress.snapshot,
  formatProgress: progress.formatLine,
  loadSettings: settings.loadSettings,
  toOpts: settings.toOpts,
  normalizeOptions: settings.normalizeOptions,
  parseParams: settings.parseParams,
  validateSettings: settings.validate,
  parseJsonc: settings.parseJsonc,
  stripComments: settings.stripComments,
  DEFAULT_SETTINGS_PATH: settings.DEFAULT_PATH,
  OPERATION_KINDS: settings.OPERATION_KINDS,
  LEVEL_RANGE: settings.LEVEL_RANGE,
  SCENARIOS: settings.SCENARIOS,
  UPLOAD_TYPES: settings.UPLOAD_TYPES,
  UPLOAD_PROVIDERS: settings.UPLOAD_PROVIDERS
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALIASES,
  DEFAULT_BASE,
  DEFAULT_SETTINGS_PATH,
  FEATURES,
  LEVEL_POLLING,
  LEVEL_RANGE,
  MODULE,
  OPERATION_KINDS,
  OPERATION_TYPE,
  PHOTO_TYPE,
  SCENARIOS,
  SECRETS,
  SIGN_ID,
  SIG_VERSION,
  STAGES,
  UPLOAD_PROVIDERS,
  UPLOAD_SIGN_ID,
  UPLOAD_TYPES,
  VIDEO_TYPE,
  VesdkClient,
  WEB_CLIENT_ID,
  WinkHD,
  applyFeature,
  buildDelivery,
  buildOperations,
  create,
  defaultSuffix,
  defaultUploadType,
  deliverWithRetry,
  download,
  featureList,
  formatLine,
  formatProgress,
  guessMime,
  inspectMedia,
  isPhotoFile,
  isVideoFile,
  loadSettings,
  md5NibbleSwapHex,
  mediaFields,
  mintGid,
  normalizeOptions,
  parseJsonc,
  parseParams,
  pathOf,
  processVideo,
  progressSnapshot,
  randomGid,
  refreshGid,
  refreshGidPayload,
  render,
  requestPolicy,
  resolveFeature,
  secretFor,
  sign,
  signedParams,
  sleep,
  snapshot,
  stripComments,
  toOpts,
  uploadBuffer,
  uploadFile,
  validateSettings,
  watch
});
