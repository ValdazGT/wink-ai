'use strict';

// Meitu analytics "Teemo / UGTR" device-token client (Node.js).
//
// This is what gives Wink its device `gid` without any account.
// Reconstructed from:
//   defpackage/tro.java      (framing + AES + RSA + MD5 sign)
//   defpackage/s0p.java      (request JSON + response parse)
//   defpackage/i2p.java      (POST {gondar,rabbit}/token/refresh)
//   defpackage/qaq.java      (RSA PKCS1 encrypt / MD5withRSA verify)
//   defpackage/o64.java      (MD5)
//   com/teemo/setup/TeemoConfigFactory.java  (hosts)
//   resources: teemo_app_key / teemo_rsa_key / teemo_et_version

const crypto = require('crypto');

const APP_KEY_HEX = '844506C7C008CF1B';
const RSA_KEY_B64 = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCIG21isWaUasAwETI38MyRC6mSW4iibBzBD08Pco3Kz/4f+bP39zLT7NACtVtQ3C1L20g99r2OStlcPrzWs76GnjR6ypsMNh8SxWI4w72IEuyF4yoaQKHYNmiQDApM8IlkPIdEN8NptVLNkKk5XyVj/cP/KCzRy0Ig4qbak5VFgQIDAQAB';
const APP_KEY = Buffer.from(APP_KEY_HEX, 'hex');           // 8 bytes
const RSA_PUB = crypto.createPublicKey({
  key: Buffer.from(RSA_KEY_B64, 'base64'),
  format: 'der',
  type: 'spki',
});
const ET_VERSION = 1;
const SDK_VERSION = '7.12.11';

function randomHex(n) { return crypto.randomBytes(n).toString('hex'); }
function uuid() { return crypto.randomUUID(); }

function frameHeader(ver, appKey, ts, md5, aesKey, rsaBlob) {
  const b = Buffer.alloc(2 + appKey.length + 8 + md5.length + aesKey.length + rsaBlob.length);
  let o = 0;
  b.writeUInt16BE(ver, o); o += 2;
  appKey.copy(b, o); o += appKey.length;
  b.writeBigUInt64BE(BigInt(ts), o); o += 8;
  md5.copy(b, o); o += md5.length;
  aesKey.copy(b, o); o += aesKey.length;
  rsaBlob.copy(b, o);
  return b;
}

/**
 * Build the request for POST {host}/token/refresh.
 * @param {object} deviceInfo the s0p.d() JSON
 * @returns {{body:Buffer, aesKey:Buffer, aesIv:Buffer}}
 */
function buildRequest(deviceInfo) {
  const aesKey = Buffer.from(randomHex(16), 'hex');  // this.b
  const aesIv = Buffer.from(randomHex(16), 'hex');   // this.f

  const json = Buffer.from(JSON.stringify(deviceInfo), 'utf8');
  const cipher = crypto.createCipheriv('aes-128-cbc', aesKey, aesIv);
  const aesBody = Buffer.concat([cipher.update(json), cipher.final()]);

  const ts = Date.now();
  const bodyForSign = Buffer.concat([Buffer.alloc(8), aesBody]);
  bodyForSign.writeBigUInt64BE(BigInt(ts), 0);
  const md5 = crypto.createHash('md5').update(bodyForSign).digest();

  const rsaBlob = crypto.publicEncrypt(
    { key: RSA_PUB, padding: crypto.constants.RSA_PKCS1_PADDING }, aesKey);

  const hdr = frameHeader(ET_VERSION, APP_KEY, ts, md5, aesKey, rsaBlob);
  const total = 7 + hdr.length + aesBody.length;
  const head = Buffer.alloc(7);
  head.writeUInt8(4, 0);
  head.writeInt32BE(total, 1);
  head.writeInt16BE(hdr.length, 5);

  return { body: Buffer.concat([head, hdr, aesBody]), aesKey, aesIv };
}

/**
 * Parse a tro.b() response frame -> { state, raw, json }
 */
function parseResponse(buf, aesKey, aesIv) {
  if (!buf || buf.length < 8) return { state: -1, raw: buf };
  const total = buf.readInt32BE(0);
  const s = buf.readInt16BE(4);
  const state = buf.readInt16BE(6);
  if (state !== 1 && state !== 2) return { state, raw: buf };
  let off = 8;
  const sig = buf.subarray(off, off + (s - 2)); off += (s - 2);
  const body = buf.subarray(off, off + ((total - s) - 6));
  let json = null;
  try {
    const d = crypto.createDecipheriv('aes-128-cbc', aesKey, aesIv);
    json = JSON.parse(Buffer.concat([d.update(body), d.final()]).toString('utf8'));
  } catch (e) {
    json = { _decryptError: String(e), _len: body.length };
  }
  return { state, sig: sig.length, raw: buf, json };
}

function deviceInfoJson({ gid = '', model = 'Pixel 6', brand = 'Google', osVersion = '14' } = {}) {
  const info = {
    imei: '', iccid: '', android_id: randomHex(8), mac_addr: '',
    advertising_id: '', g_uuid: uuid(), vaid: '', oaid: '', aaid: '', model,
  };
  return {
    gid,
    sdk_version: SDK_VERSION,
    old_info: {},
    current_info: info,
    device_info: {
      device_model: model,
      brand,
      os_type: 'Android',
      os_version: osVersion,
      carrier: '',
      network: 'wifi',
      cpu_processor: '',
      cpu_abis: 'arm64-v8a',
    },
    android_update_count: '0',
  };
}

const HOSTS = [
  'https://gondar.meitustat.com',
  'https://rabbit.meitustat.com',
];

/**
 * Register/fetch a device gid token. Returns the first successful response.
 */
async function fetchGidToken(opts = {}) {
  const json = deviceInfoJson(opts);
  const { body, aesKey, aesIv } = buildRequest(json);
  const hosts = opts.hosts || HOSTS;
  const results = [];
  for (const h of hosts) {
    const url = h.replace(/\/$/, '') + '/token/refresh';
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body,
      });
      const buf = Buffer.from(await res.arrayBuffer());
      const parsed = parseResponse(buf, aesKey, aesIv);
      results.push({ url, status: res.status, ...parsed });
      if (parsed.state === 1 || parsed.state === 2) break;
    } catch (e) {
      results.push({ url, error: String(e) });
    }
  }
  return results;
}

module.exports = { buildRequest, parseResponse, deviceInfoJson, fetchGidToken, ET_VERSION, APP_KEY_HEX };
