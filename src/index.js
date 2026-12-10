'use strict';

// Public module surface. Consumers import from here rather than from src/.
//
//   const { WinkHD, sign, uploadFile } = require('wink-hd');
//   import { WinkHD } from 'wink-hd';

const { WinkHD } = require('./winkhd');
const { VesdkClient, DEFAULT_BASE, SIGN_ID, WEB_CLIENT_ID } = require('./api');
const { sign, signedParams, pathOf, md5NibbleSwapHex } = require('./sig');
const { secretFor, SECRETS, SIG_VERSION } = require('./secrets');
const { buildDelivery, buildOperations, OPERATION_TYPE, LEVEL_POLLING } = require('./delivery');
const upload = require('./upload');
const { processVideo, download, randomGid, deliverWithRetry } = require('./hd');
const settings = require('./settings');
const progress = require('./progress');

module.exports = {
  WinkHD,
  create: (opts) => new WinkHD(opts),

  VesdkClient, DEFAULT_BASE, SIGN_ID, WEB_CLIENT_ID,

  sign, signedParams, pathOf, md5NibbleSwapHex,
  secretFor, SECRETS, SIG_VERSION,

  buildDelivery, buildOperations, OPERATION_TYPE, LEVEL_POLLING,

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

  processVideo, download, randomGid, deliverWithRetry,
  watch: progress.watch,
  progressSnapshot: progress.snapshot,
  formatProgress: progress.formatLine,

  loadSettings: settings.loadSettings,
  toOpts: settings.toOpts,
  validateSettings: settings.validate,
  parseJsonc: settings.parseJsonc,
  stripComments: settings.stripComments,
  DEFAULT_SETTINGS_PATH: settings.DEFAULT_PATH,
  OPERATION_KINDS: settings.OPERATION_KINDS,
  LEVEL_RANGE: settings.LEVEL_RANGE,
  SCENARIOS: settings.SCENARIOS,
  UPLOAD_TYPES: settings.UPLOAD_TYPES,
  UPLOAD_PROVIDERS: settings.UPLOAD_PROVIDERS,
};
