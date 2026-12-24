# 07 - Upload

The cloud worker downloads `source_url` itself, so the file must be reachable
**from Meitu's network**. Hosting it anywhere public is not enough.

## Why third-party hosts fail

| `source_url` host | worker result |
|---|---|
| `download.samplelib.com` | fetched successfully |
| `upload.lntrl.dev` | `error_code 21202`, `HTTP Error 403: Forbidden` |
| `pomf2.lain.la` | `error_code 21202`, `<urlopen error [Errno 101] Network is unreachable>` |
| `tmpfiles.org` | returned an HTML interstitial instead of the file |

`21202` is the worker's fetch failure code and is reported by
`GET /meitu_ai/query`. The reliable route is the app's own upload, which lands the
file on `oss-vesdk-wink-priv.meitudata.com`.

## The flow

```
GET  strategy.app.meitudata.com/upload/policy
       ?app=vesdk&type=vesdk-wink-video&count=1&version=1.2.0.9
       &app_version=3.22.5&support_s3_upload=true&suffix=mp4&platform=android
       &sig=…&sigTime=…&sigVersion=…
     → [ { order: ["oss","qiniu"],
           oss:   { credentials:{access_key,secret_key,session_token},
                    bucket, url, region, key, … },
           qiniu: { token, key, url:"https://up-qagw.meitudata.com", … } } ]

POST up-qagw.meitudata.com/            (multipart: token, key, file)
     → { url: "https://oss-vesdk-wink-priv.meitudata.com/<key>?k=…&t=…", … }
```

The returned `url` is the `source_url` to hand to
[delivery](06-delivery.md).

### `upload/policy` parameters

From `defpackage/hcd.java`.

| param | value | source |
|---|---|---|
| `app` | `vesdk` | `w83.f()` (module) |
| `type` | `vesdk-wink-video` / `vesdk-wink-photo` | `q5m.a.c()` / `q5m.a.b()` |
| `count` | number of files | caller |
| `version` | `1.2.0.9` | hard-coded in `hcd` |
| `app_version` | app versionName | `PackageInfo` |
| `support_s3_upload` | `true` | `xm2` availability check |
| `suffix` | file suffix (`mp4`, `jpg`, …) | caller |
| `platform` | `android` | hard-coded |
| `sig`, `sigTime`, `sigVersion` | signature | `clientId 6184556760494309377` |

The request is signed with the **upload** clientId `6184556760494309377`
(secret `aTq3qEh_1ILmsPIt`), which is different from the vesdk API clientId.

The `Access-Token` value, when present, is appended to the signature input
(`hcd.java` builds an extra array slot for it).

### Strategy hosts

```java
// defpackage/hcd.java:34
public static final String[] d = {
  "https://strategy.app.meitudata.com/",
  "https://strategy-secondary.app.meituyun.com/",
};
```

`n(aVar)` picks a host by module/type environment; the global environment is
`Normal`, which uses the pair above (indexed by an incrementing counter).

### Response

An array of providers in preference order. Each provider has a `key` (object
path), `url` (upload endpoint) and credentials:

* **qiniu** - `token` is an upload token whose policy embeds a `mimeLimit`; the
  token decides which MIME types are accepted.
* **oss** - Aliyun STS credentials (`access_key`, `secret_key`, `session_token`)
  plus `bucket`, `region`, `is_public`. `url` is `https://upload.meitudata.com`.

Note the MIME allowlist: `vesdk-wink-video` accepts `video/*;application/octet-stream;text/plain`,
while `vesdk-wink-photo` accepts `image/webp;image/jpeg;image/png;image/gif;image/bmp;…`.
Uploading a JPEG through the video policy fails with
`{"status":403,"error":"MIME type not allowed: image/jpeg"}`, which is why
`wink-ai` picks the policy from the file extension, or pass `video: false` to force the photo policy.

### Callback

The provider appends a callback URL to the object metadata; when the upload
completes, Meitu's strategy service records the object and the provider response
carries the final `url` (a private-bucket URL with a signed query
`?k=…&t=…`). The worker uses that URL to fetch the source.

## Implementation

`src/upload.js`:

* `requestPolicy(opts)` - GET + signature, tries both strategy hosts.
* `uploadBuffer(data, opts)` - Qiniu multipart upload; Aliyun OSS SigV4 `PUT`
  as a fallback when the policy only offers `oss`.
* `uploadFile(path, opts)` - reads from disk and calls `uploadBuffer`.

Policy selection helpers:

* `defaultUploadType(file, video)` - `video: false` forces the photo policy; otherwise
  the file extension decides; defaults to the video policy.
* `defaultSuffix(file, type)` - extension, falling back to `mp4` / `jpg`.
* `guessMime(file)` - content type for the multipart part.

## Verified

| test | result |
|---|---|
| video policy, `vesdk-wink-video` | policy returned, Qiniu upload OK, URL fetchable |
| photo policy, `vesdk-wink-photo` | policy returned, 50 KB JPEG uploaded, worker processed it |
| image through the video policy | rejected: `MIME type not allowed: image/jpeg` |
| 143 MiB file | uploaded in ~9 s, worker processed it |
| two strategy hosts | `strategy.app.meitudata.com` answers; the secondary is a fallback |
