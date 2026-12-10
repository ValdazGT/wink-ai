// wink-hd — ESM entry.
//
//   import wink, { WinkHD, sign } from 'wink-hd';
//
// The implementation is CommonJS; this wrapper re-exports it as named bindings.

import cjs from './src/index.js';

export default cjs;

export const {
  WinkHD,
  create,
  VesdkClient,
  DEFAULT_BASE,
  SIGN_ID,
  WEB_CLIENT_ID,
  sign,
  signedParams,
  pathOf,
  md5NibbleSwapHex,
  secretFor,
  SECRETS,
  SIG_VERSION,
  buildDelivery,
  buildOperations,
  OPERATION_TYPE,
  LEVEL_POLLING,
  requestPolicy,
  uploadBuffer,
  uploadFile,
  defaultUploadType,
  defaultSuffix,
  guessMime,
  isPhotoFile,
  isVideoFile,
  VIDEO_TYPE,
  PHOTO_TYPE,
  MODULE,
  UPLOAD_SIGN_ID,
  processVideo,
  download,
  randomGid,
  deliverWithRetry,
  watch,
  progressSnapshot,
  formatProgress,
  loadSettings,
  toOpts,
  validateSettings,
  parseJsonc,
  stripComments,
  DEFAULT_SETTINGS_PATH,
  OPERATION_KINDS,
  LEVEL_RANGE,
  SCENARIOS,
  UPLOAD_TYPES,
  UPLOAD_PROVIDERS,
} = cjs;
