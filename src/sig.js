'use strict';

// VESDK (vesdk.meitu.com) request signer — Node.js port of the Wink 3.22.5 signer.
//
// Native origin: lib/arm64-v8a/libnativeff.so
//   sha256 641a1ef30e6090f7f1b23bff13c445564216cc078f793870f4dc4459f317a179
//   ElfReader.nativeReadElfV1(path, values[], clientId) -> [sig, sigVersion, sigTime]
//
// Algorithm (FUN_0010ceb0 @0xceb0):
//   payload = path + join(sort(values)) + secret(clientId) + decimal(sigTime_ms)
//   digest  = MD5(payload)
//   sig     = hex(digest) with both hex digits of every byte swapped
//
// Verified against the live server (GET /builtin_material/localize -> code 0).

const crypto = require('crypto');
const { SIG_VERSION, secretFor } = require('./secrets');

function md5NibbleSwapHex(buf) {
  const d = crypto.createHash('md5').update(buf).digest();
  let out = '';
  for (const b of d) {
    out += (b & 0x0f).toString(16) + (b >> 4).toString(16);
  }
  return out;
}

// Replicates the Java `path` normalisation used before nativeReadElf.
function pathOf(urlPath) {
  let p = urlPath || '';
  if (p.startsWith('/v')) {
    const i = p.indexOf('/', 2);
    p = i !== -1 ? p.slice(i + 1) : p;
  } else if (p.startsWith('/')) {
    p = p.slice(1);
  }
  return p;
}

/**
 * @param {string} path     request path as the app computes it (leading '/', '/v1/' stripped)
 * @param {string[]} values parameter VALUE strings, in send order
 * @param {string} clientId signing clientId (needs a secret in the native table)
 * @param {number} [tsMs]   sigTime override (ms)
 * @returns {{sig:string, sigTime:string, sigVersion:string}}
 */
function sign(path, values, clientId, tsMs) {
  const ts = tsMs == null ? Date.now() : tsMs;
  const parts = [Buffer.from(path, 'utf8')];
  for (const v of values.map(String).slice().sort()) {
    parts.push(Buffer.from(v, 'utf8'));
  }
  parts.push(Buffer.from(secretFor(clientId), 'utf8'));
  parts.push(Buffer.from(String(ts), 'ascii'));
  const sig = md5NibbleSwapHex(Buffer.concat(parts));
  return { sig, sigTime: String(ts), sigVersion: SIG_VERSION };
}

/**
 * Append sig/sigTime/sigVersion to a list of [key, value] pairs.
 * @param {string} urlPath
 * @param {Array<[string,string]>} params
 * @param {string} clientId
 * @param {{token?:string, tsMs?:number}} [opts] token = Access-Token value (signed too)
 */
function signedParams(urlPath, params, clientId, opts = {}) {
  const values = params.map(([, v]) => String(v));
  if (opts.token) values.unshift(opts.token);
  const { sig, sigTime, sigVersion } = sign(pathOf(urlPath), values, clientId, opts.tsMs);
  return params.concat([['sig', sig], ['sigTime', sigTime], ['sigVersion', sigVersion]]);
}

module.exports = { sign, signedParams, pathOf, md5NibbleSwapHex };
