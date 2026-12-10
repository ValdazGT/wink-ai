'use strict';

// Wink's own upload flow (Puff strategy -> Qiniu/OSS) so the cloud task can
// fetch the source video from Meitu's own storage instead of a third-party host.
//
// Reconstructed from:
//   defpackage/hcd.java   (upload/policy request + sign with clientId 6184556760494309377)
//   defpackage/q5m.java   (PuffFileType tags: "vesdk-wink-video" / "vesdk-wink-photo")
//   defpackage/w83.java   (module "vesdk")
//
// Free hosts (catbox/pomf/tmpfiles/…) fail: the Meitu fetcher cannot reach them
// (error_code 21202 "Network is unreachable" / "HTTP 403").

const crypto = require('crypto');
const { sign } = require('./sig');

const STRATEGY_HOSTS = [
  'https://strategy.app.meitudata.com/',
  'https://strategy-secondary.app.meituyun.com/',
];
const UPLOAD_SIGN_ID = '6184556760494309377';
const MODULE = 'vesdk';
const VIDEO_TYPE = 'vesdk-wink-video';
const PHOTO_TYPE = 'vesdk-wink-photo';

function multipart(fields, fileField, filename, mime, data) {
  const boundary = '----wink' + crypto.randomBytes(12).toString('hex');
  const parts = [];
  for (const [k, v] of Object.entries(fields)) {
    parts.push(Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  }
  parts.push(Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="${fileField}"; filename="${filename}"\r\n` +
    `Content-Type: ${mime}\r\n\r\n`));
  parts.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}

/**
 * GET {strategy}/upload/policy — returns the parsed policy object.
 * @param {string} type "vesdk-wink-video" | "vesdk-wink-photo"
 */
async function requestPolicy(opts = {}) {
  const type = opts.type || VIDEO_TYPE;
  const params = [
    ['app', MODULE],
    ['type', type],
    ['count', '1'],
    ['version', '1.2.0.9'],
    ['app_version', opts.appVersion || '3.22.5'],
    ['support_s3_upload', 'true'],
    ['suffix', opts.suffix == null ? 'mp4' : opts.suffix],
    ['platform', 'android'],
  ];
  const values = params.map(([, v]) => String(v));
  if (opts.accessToken) values.push(opts.accessToken);
  const { sig, sigTime, sigVersion } = sign('upload/policy', values, UPLOAD_SIGN_ID);
  const qs = new URLSearchParams(params.concat([['sig', sig], ['sigTime', sigTime], ['sigVersion', sigVersion]])).toString();

  const hosts = opts.host ? [opts.host] : STRATEGY_HOSTS;
  let lastErr;
  for (const h of hosts) {
    try {
      const res = await fetch(h + 'upload/policy?' + qs, { headers: { 'User-Agent': 'okhttp/4.12.0' } });
      const text = await res.text();
      const json = JSON.parse(text);
      if (Array.isArray(json) && json[0]) return json[0];
      lastErr = new Error('upload/policy: ' + text);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('upload/policy failed');
}

/**
 * Upload a local file through Wink's storage and return its public-ish URL
 * (an oss-vesdk-wink-priv.meitudata.com URL with a signed query).
 */
async function uploadBuffer(data, opts = {}) {
  const policy = await requestPolicy(opts);
  const order = policy.order || ['qiniu'];
  const results = [];

  // 1) Qiniu form upload (works without extra deps)
  if (order.includes('qiniu') && policy.qiniu && opts.useOss !== true) {
    const qi = policy.qiniu;
    const { body, contentType } = multipart(
      { token: qi.token, key: qi.key },
      'file', opts.filename || 'video.mp4', opts.mime || 'video/mp4', data);
    const res = await fetch((qi.url || 'https://up-qagw.meitudata.com') + '/', {
      method: 'POST', headers: { 'Content-Type': contentType, 'User-Agent': 'okhttp/4.12.0' }, body,
    });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch { json = { raw: text }; }
    if (json.url) return { url: json.url, storage: 'qiniu', policy, response: json };
    results.push({ storage: 'qiniu', status: res.status, response: json });
    throw new Error('qiniu upload failed: ' + JSON.stringify(json).slice(0, 300));
  }

  // 2) OSS (Aliyun SigV4) PUT — used when only the oss provider is returned
  const oss = policy.oss;
  if (oss && oss.credentials) {
    const date = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '') ;  // YYYYMMDDTHHMMSSZ
    const dateShort = date.slice(0, 8);
    const host = (oss.url || 'https://upload.meitudata.com').replace(/^https?:\/\//, '');
    const key = oss.key;
    const contentMd5 = crypto.createHash('md5').update(data).digest('base64');
    const scope = `${dateShort}/${oss.region}/oss/aliyun_v4_request`;
    const canonicalHeaders =
      `content-md5:${contentMd5}\nhost:${host}\nx-oss-date:${date}\nx-oss-security-token:${oss.credentials.session_token}\n`;
    const signedHeaders = 'content-md5;host;x-oss-date;x-oss-security-token';
    const canonicalRequest = ['PUT', '/' + key, '', canonicalHeaders, signedHeaders,
      crypto.createHash('sha256').update(data).digest('hex')].join('\n');
    const stringToSign = ['OSS4-HMAC-SHA256', date, scope,
      crypto.createHash('sha256').update(canonicalRequest).digest('hex')].join('\n');
    const hmac = (k, s) => crypto.createHmac('sha256', k).update(s).digest();
    const signingKey = hmac(hmac(hmac(hmac('aliyun_v4' + oss.credentials.secret_key, dateShort), oss.region), 'oss'), 'aliyun_v4_request');
    const signature = crypto.createHmac('sha256', signingKey).update(stringToSign).digest('hex');
    const authorization = `OSS4-HMAC-SHA256 Credential=${oss.credentials.access_key}/${scope}, ` +
      `Signature=${signature}`;
    const res = await fetch(`https://${host}/${key}`, {
      method: 'PUT',
      headers: {
        'Content-MD5': contentMd5,
        'x-oss-date': date,
        'x-oss-security-token': oss.credentials.session_token,
        'x-oss-content-sha256': 'UNSIGNED-PAYLOAD',
        'Authorization': authorization,
      },
      body: data,
    });
    const text = await res.text();
    results.push({ storage: 'oss', status: res.status, response: text.slice(0, 300) });
    if (res.ok) return { url: oss.access_url || `https://${host}/${key}`, storage: 'oss', policy, response: text };
    throw new Error('oss upload failed: HTTP ' + res.status + ' ' + text.slice(0, 300));
  }
  throw new Error('no upload provider available: ' + JSON.stringify(order));
}

async function uploadFile(path, opts = {}) {
  const fs = require('fs');
  return uploadBuffer(fs.readFileSync(path), opts);
}

module.exports = { requestPolicy, uploadBuffer, uploadFile, VIDEO_TYPE, PHOTO_TYPE, MODULE, UPLOAD_SIGN_ID };
