// Public module surface. Consumers import from here rather than from src/.
//
//   import { WinkHD, render, sign, uploadFile } from 'wink-ai';
//
// The package is ESM-only. CommonJS callers on Node >= 22.12 can still use
// require('wink-ai'), which loads this file through require(esm).

import { WinkHD } from './winkhd.js';
import { VesdkClient, DEFAULT_BASE, SIGN_ID, WEB_CLIENT_ID } from './api.js';
import { sign, signedParams, pathOf, md5NibbleSwapHex } from './sig.js';
import { secretFor, SECRETS, SIG_VERSION } from './secrets.js';
import { buildDelivery, buildOperations, OPERATION_TYPE, LEVEL_POLLING } from './delivery.js';
import { processVideo, download, randomGid, deliverWithRetry, sleep } from './hd.js';
import { FEATURES, ALIASES, resolveFeature, applyFeature, featureList } from './features.js';
import { inspectMedia, mediaFields } from './media.js';
import * as upload from './upload.js';
import * as settings from './settings.js';
import * as progress from './progress.js';

const create = (opts) => new WinkHD(opts);

// Renders one source with a settings.json-shaped options object.
//   await render('photo.jpg', { feature: 'super-res', gear: '2k' });
async function render(input, options = {}) {
  const hd = new WinkHD();
  return hd.render(input, options);
}

export {
  WinkHD,
  create,
  render,

  VesdkClient, DEFAULT_BASE, SIGN_ID, WEB_CLIENT_ID,

  sign, signedParams, pathOf, md5NibbleSwapHex,
  secretFor, SECRETS, SIG_VERSION,

  buildDelivery, buildOperations, OPERATION_TYPE, LEVEL_POLLING,

  FEATURES, ALIASES, resolveFeature, applyFeature, featureList,
  inspectMedia, mediaFields,

  processVideo, download, randomGid, deliverWithRetry, sleep,
};

export {
  requestPolicy, uploadBuffer, uploadFile,
  defaultUploadType, defaultSuffix, guessMime, isPhotoFile, isVideoFile,
  VIDEO_TYPE, PHOTO_TYPE, MODULE, UPLOAD_SIGN_ID,
} from './upload.js';

// snapshot/formatLine are the canonical names; the longer aliases are kept so
// existing callers of the old CommonJS surface keep working.
export {
  watch, snapshot, formatLine, STAGES,
  snapshot as progressSnapshot,
  formatLine as formatProgress,
} from './progress.js';

export { mintGid, refreshGid, refreshGidPayload } from './gid.js';

export {
  loadSettings, toOpts, normalizeOptions, parseParams, parseJsonc, stripComments,
  validate as validateSettings,
  DEFAULT_PATH as DEFAULT_SETTINGS_PATH,
  OPERATION_KINDS, LEVEL_RANGE, SCENARIOS, UPLOAD_TYPES, UPLOAD_PROVIDERS,
} from './settings.js';

export default {
  WinkHD, create, render,
  VesdkClient, DEFAULT_BASE, SIGN_ID, WEB_CLIENT_ID,
  sign, signedParams, pathOf, md5NibbleSwapHex,
  secretFor, SECRETS, SIG_VERSION,
  buildDelivery, buildOperations, OPERATION_TYPE, LEVEL_POLLING,
  FEATURES, ALIASES, resolveFeature, applyFeature, featureList,
  inspectMedia, mediaFields,
  requestPolicy: upload.requestPolicy, uploadBuffer: upload.uploadBuffer,
  uploadFile: upload.uploadFile, defaultUploadType: upload.defaultUploadType,
  defaultSuffix: upload.defaultSuffix, guessMime: upload.guessMime,
  isPhotoFile: upload.isPhotoFile, isVideoFile: upload.isVideoFile,
  VIDEO_TYPE: upload.VIDEO_TYPE, PHOTO_TYPE: upload.PHOTO_TYPE,
  MODULE: upload.MODULE, UPLOAD_SIGN_ID: upload.UPLOAD_SIGN_ID,
  processVideo, download, randomGid, deliverWithRetry, sleep,
  watch: progress.watch, snapshot: progress.snapshot, formatLine: progress.formatLine,
  STAGES: progress.STAGES,
  progressSnapshot: progress.snapshot, formatProgress: progress.formatLine,
  loadSettings: settings.loadSettings, toOpts: settings.toOpts,
  normalizeOptions: settings.normalizeOptions, parseParams: settings.parseParams,
  validateSettings: settings.validate, parseJsonc: settings.parseJsonc,
  stripComments: settings.stripComments, DEFAULT_SETTINGS_PATH: settings.DEFAULT_PATH,
  OPERATION_KINDS: settings.OPERATION_KINDS, LEVEL_RANGE: settings.LEVEL_RANGE,
  SCENARIOS: settings.SCENARIOS, UPLOAD_TYPES: settings.UPLOAD_TYPES,
  UPLOAD_PROVIDERS: settings.UPLOAD_PROVIDERS,
};
