# wink-ai

Node.js client for **`vesdk.meitu.com`** - the cloud backend behind Wink's
**HD video / 画质修复 (AI repair)** and its standalone editing features (super
resolution, color boost, old-photo restore, text erase, frame interpolation, …).
Reimplemented from Wink 3.22.5. **Works without an account.**

The request signer is a clean-room port of the app's native signer
(`lib/arm64-v8a/libnativeff.so`), and the media upload replays the app's own
`upload/policy` → Qiniu/OSS flow so the cloud worker can fetch the source file.

```
$ node cli.js hd-file video.mp4 --out out.mp4
uploaded: https://oss-vesdk-wink-priv.meitudata.com/mtlab_video/6b1a7d...mp4?k=...&t=...
msg_id: 98760c92-bb25-48ac-464e-r0098cc38001
result url: https://oss-vesdk-wink-bj.meituyun.com.cn/aigc_result/14939a02-...mp4
profile: {"media_data_width":1080,"media_data_height":1080,"media_data_fps":30,"media_data_size":26792100}
saved: out.mp4 (26792100 bytes)
```

720×720 → **1080×1080**, 2.1 MB → 26.8 MB, ~3 minutes.

---

## Install

Node.js 18+ (uses global `fetch`). No runtime dependencies.

```bash
git clone https://github.com/ValdazGT/wink-ai.git
cd wink-ai
npm install          # installs esbuild, used only for building
npm run build        # src/ -> dist/esm, dist/cjs, dist/types
npm test
node cli.js quality_init # smoke test: needs no account
```

## Layout

`src/` is the source of truth. `npm run build` writes:

* `dist/esm/` - ESM build mirroring the files in `src/` (plus a `package.json` with `"type": "module"`)
* `dist/cjs/` - CommonJS build mirroring the files in `src/`, with `.cjs` extensions
* `dist/types/index.d.ts` - type declarations
* `dist/settings.json` - copy of the default settings

`package.json` maps `import` to `dist/esm/index.js` and `require` to
`dist/cjs/index.cjs`. The committed `dist/` is the output of the same build.

## Settings

All render options live in **`settings.json`** - a JSONC file (comments allowed; the
operations cheat sheet is written inside it). `src/settings.js` strips the comments and
validates the values. Command line flags always win over the file.

```bash
node cli.js settings # print the resolved values
node cli.js hd-file video.mp4 --dry-run # show the exact request body
```

`node cli.js settings` on the shipped defaults:

```json
{
  "scenario": "ai_repair",
  "video": true,
  "operations": [["quality", 1]],
  "mediaInfo": "{}",
  "j420Trans": "0",
  "clientId": "1189857476",
  "signId": "6363893335161044992",
  "gid": "",
  "rotateGid": true,
  "pollMs": 5000,
  "timeoutMs": 900000,
  "retries": 6,
  "uploadType": "vesdk-wink-video",
  "uploadProvider": "qiniu",
  "appVersion": "3.22.5",
  "download": true,
  "out": "out.mp4"
}
```

Key parts of `settings.json`:

| key | default | meaning |
|---|---|---|
| `operations[]` | `[{kind:"quality",level:1}]` | enabled operations (table below) |
| `scenario` | `"ai_repair"` | `ai_repair` / `pro` / `quality_hd` / `plain` (needs `--type`, the `function_type` from `func_list`) |
| `feature` / `gear` | `""` / `""` | named standalone feature and its gear; sets scenario/type/video/params |
| `params` | `{}` | extra delivery form fields, e.g. `{ "sr_mode": 2 }` |
| `video` | `true` | `true` → type 22, `false` → photo type 23 |
| `open_degree` | `null` | strength for quality level 3 |
| `media_info` / `j420_trans` | `"{}"` / `0` | delivery fields |
| `upload.type` / `.provider` | `vesdk-wink-video` / `qiniu` | where the file lands |
| `client_id` / `sign_id` | `1189857476` / `6363893335161044992` | request + signing identity |
| `gid` / `gid_auto_rotate` | `""` / `true` | device id; empty = register one on first use, rotated on throttle |
| `poll_ms` / `timeout_ms` / `retries` | `5000` / `900000` / `6` | polling and throttle retry |
| `input.path` / `input.url` | `""` | default for `hd-file` / `hd` |
| `output.download` / `.file` | `true` / `out.mp4` | result download |

Overriding works at both levels:

```bash
# settings.json:  "operations": [ {"kind":"quality","level":3} ], "open_degree": 60
node cli.js hd-file video.mp4 --settings ./my.json

# one-off, no file edit
node cli.js hd-file video.mp4 --level 4 # AI超清
node cli.js hd-file photo.jpg --photo --ops quality:1 # photo pipeline
node cli.js hd https://host/x.mp4 --ops quality:2,super:2 --j420 1 --provider oss
```

## Usage

```bash
node cli.js hd-file video.mp4 --out out.mp4 # upload + HD + download  (main entry)
node cli.js hd      https://host/v.mp4 --out out.mp4
node cli.js render  photo.jpg --feature super-res --gear 2k --out photo-2k.jpg
node cli.js features # list the named standalone features
node cli.js upload  video.mp4 # upload only, print the storage URL
node cli.js quality_init # HD feature list (63001 高清, 63002 超清, …)
node cli.js func_list
node cli.js sign /builtin_material/localize a b
node cli.js delivery ai_repair https://host/v.mp4
node cli.js query <msg_id>
node cli.js progress <msg_id> # live status for a running task
```

Options:

| flag | meaning |
|---|---|
| `--settings <file>` | settings file (default `./settings.json`) |
| `--dry-run` | print the resolved options and request body, no network calls |
| `--gid <numeric>` | device id; default: register a new one (see below), auto-rotated on throttling |
| `--ops <list>` | operations, e.g. `--ops quality:1,denoise:1,super:2` |
| `--level <n>` | quality level 1..4 → polling 1/11/13/54 |
| `--open-degree <n>` | only applied to quality level 3 |
| `--photo` | photo pipeline (`type=23`) instead of video (`22`) |
| `--token <t>` | account `Access-Token` (optional; it is signed too) |
| `--scenario <s>` | `ai_repair` (default) · `pro` · `quality_hd` · `plain` (with `--type` = `function_type` from `func_list`) |
| `--feature <name>` | named feature from `node cli.js features` (e.g. `super-res`, `color-enhance`, `old-photo-restore`, `frame-interpolation`, `cutout`) |
| `--gear <name>` | feature gear where present (`super-res`: `1080p` / `2k` / `4k` / `8k`) |
| `--params <k:v,...>` | extra delivery form fields, e.g. `--params sr_mode:2,material_id:123` |
| `--sr-mode <n>` | shorthand for `--params sr_mode:<n>` |
| `--out <file>` | download the result |
| `--poll-ms` / `--timeout-ms` / `--retries` | polling and retry tuning |
| `--sign-id` / `--client-id` | override the signing / request client id |
| `--json` | machine-readable output |

Progress for an existing task: `node cli.js progress <msg_id> [--poll-ms 3000]`,
or `hd.progress(msgId, opts)` from the module. The server usually reports
`predict_elapsed: 0`, so the percentage is best-effort; state, stage flags and
elapsed time are always available. Details in [docs/16-progress.md](docs/16-progress.md).

## HD for images and videos

Both media types use the same pipeline. Three things differ:

| | video | image |
|---|---|---|
| upload policy | `vesdk-wink-video` | `vesdk-wink-photo` (carries an image MIME allowlist) |
| delivery `type` | `22` | `23` |
| `quality_ai_params` keys | `1/11/13/54` (quality) | `2/12/24` (+ `55` for AI超清; adds `return_ext: 1` on 1-3) |
| AI UHD (level 4) delivery | `type=22`, key `54` | `type=55` + `classical=1`, key `55` (not `type=23`) |

```bash
# video
node cli.js hd-file clip.mp4  --level 2 --out clip_hd.mp4

# image (--photo switches both the policy and the delivery type)
node cli.js hd-file photo.jpg --photo --out photo_hd.jpg
```

```js
import { WinkHD } from 'wink-ai';

// video: 720p -> 1080p
await new WinkHD().hdFile('clip.mp4', { out: 'clip_hd.mp4' }); // registers a gid if needed

// image: 720x720 -> 1440x1440
await new WinkHD({ video: false })
  .hdFile('photo.jpg', { out: 'photo_hd.jpg' });
```

A JPEG sent through the video policy is rejected (`MIME type not allowed`), so pass
`--photo` or use a file extension the client recognises. Full details and the
per-level key tables: [docs/15-images-and-videos.md](docs/15-images-and-videos.md).

## Defaults

Everything below is what the CLI/library sends when you pass no flags. The values mirror
the app, not arbitrary choices.

### Request defaults

| setting | default | source |
|---|---|---|
| `client_id` (request) | `1189857476` | H5/MTCP client id (`w94.java`) - the record the server authorises |
| signing clientId | `6363893335161044992` | the `v9k` interceptor shipped with the vesdk retrofit |
| `version` | `3.22.5` | app versionName |
| `vesdk_version` | `7.11.4` | `tyk.j()` |
| `client_language` / `client_os` / `client_model` | `zh_CN` / `14` / `Pixel 6` | `jwa` (HeaderInterceptor) common params |
| `client_network` / `client_channel_id` | `wifi` / `official` | `jwa` |
| `gid` | registered on first use | id from `mintGid()`; served almost always, unlike a random one. Can be pinned |
| `invoke_from` | `1` | `RealCloudHandler.delivery()` |
| signature | `sig`, `sigTime` (now, ms), `sigVersion=1.2` | `libnativeff.so` |

### Delivery defaults (`scenario = ai_repair`)

| field | default |
|---|---|
| `type` | `22` (AI repair, video) · `23` if `--photo` |
| `source_url` | the uploaded Meitu storage URL |
| `media_info` | `{}` |
| `j420_trans` | `0` |
| `force` | `0` |
| `quality_ai_params` | `{"1":{}}` |
| `ext_params` | `{"operationList":[{"type":1,"level":1}]}` |

`{"1":{}}` is the app's **"HD / dasar"** state: only the quality operation is enabled
with `QUALITY_REPAIR_VIDEO_LEVEL_1` (levelIndex 1). Levels 1 and 2 carry no extra
`AiRepairParam` fields - the app serialises an all-null object, i.e. `{}`.

### Operations

| `--ops` value | operation `type` | effect on `quality_ai_params` |
|---|---|---|
| `quality:1` | 1 (画质修复) | key `1` → `{}` (HD, default) |
| `quality:2` | 1 | key `11` → `{}` (super-HD) |
| `quality:3` | 1 | key `13` → `{"open_degree":N}` (portrait) |
| `quality:4` | 1 | key `54` → `{}` (AI ultra-HD) |
| `super:1/2/3` | 2 (超清) | key `5` → `{"sr_mode":1/2/3}` |
| `denoise:1/2/3` | 3 (降噪) | key `9` → `{"denoise_level":"low/median/high"}` |
| `night:1/2` | 5 (夜景) | key `19` → `{"denoise_level":"low/median"}` |
| `color:1` | 4 (色彩增强) | key `14` → `{}` |
| `frames:1` | 6 (补帧) | key `4` → `{}` |
| `shake:1/2/3` | 7 (防抖) | no key (skipped) |


Only enabled operations are sent; the app starts every operation at level 0 (off).

`--photo` maps quality/super/denoise/night/color to the photo polling keys
(`2/12/24`, `6`, `10`, `20`, `15`) and adds `return_ext: 1` for quality levels 1..3.

### Polling defaults

| setting | default |
|---|---|
| first poll delay | `--poll-ms` (5000 ms; 8000 in the examples above) |
| overall timeout | `--timeout-ms` 900000 ms |
| `error_code 29901` | treated as "not ready yet", keeps polling |
| `error_code 1999` on delivery | the server serves an *unregistered* device id from a small pool (~40%, and 0% when fired back to back). `deliverWithRetry` answers it by registering a new device and retrying at once; only if that is refused too does it fall back to paced retries |
| `error_code 21202` | media fetch failure by the worker (bad `source_url`) |

### Upload defaults

| setting | default | source |
|---|---|---|
| strategy host | `https://strategy.app.meitudata.com/` (fallback `strategy-secondary.app.meituyun.com`) | `hcd.java:34` |
| endpoint | `upload/policy` | `hcd.java:316` |
| signing clientId | `6184556760494309377` | `hcd.java:303` |
| `app` (module) | `vesdk` | `w83.f()` |
| `type` | `vesdk-wink-video` (`vesdk-wink-photo` for images) | `q5m.a.c()` / `q5m.a.b()` |
| `version` / `app_version` | `1.2.0.9` / `3.22.5` | `hcd.java` |
| `support_s3_upload` | `true` | `hcd.java` |
| `suffix` / `platform` | `mp4` / `android` | `hcd.java` |
| provider | `qiniu` form upload to `https://up-qagw.meitudata.com/` (OSS SigV4 `PUT` as fallback) | response `order` |

---

## How it fits together

```
local file
   │  1. GET  strategy.app.meitudata.com/upload/policy?app=vesdk&type=vesdk-wink-video&…
   │         signed with clientId 6184556760494309377
   │     → Qiniu token + Aliyun STS credentials
   │  2. POST multipart to up-qagw.meitudata.com (token, key, file)
   │     → callback returns https://oss-vesdk-wink-priv.meitudata.com/<key>?k=…&t=…
   ▼
delivery   POST vesdk.meitu.com/meitu_ai/delivery
   │         client_id=1189857476, gid=<numeric>, type=22, source_url=<oss url>,
   │         quality_ai_params={"1":{}}, sig signed with clientId 6363893335161044992
   │     → { "msg_id": "…" }
   ▼
query      GET  vesdk.meitu.com/meitu_ai/query?msg_id=…
   │         29901 = not ready yet → keep polling
   ▼
result     response.media_info_list[0].media_data → HD mp4
```

## As a module

The package ships both ESM and CommonJS builds (`dist/esm` and `dist/cjs`), so
`import` and `require` both work from Node 18+. The examples import the built
package by name:

```js
import wink, { WinkHD, render, sign, uploadFile } from 'wink-ai';
```

High level, with the same option shape as `settings.json` (no file needed):

```js
import { render } from 'wink-ai';

const res = await render('photo.jpg', {
  feature: 'super-res', // key from `node cli.js features`
  gear: '4k',
  output: { download: true, file: 'photo-4k.jpg' },
  poll_ms: 5000,
});
// res: { msgId, fields, result: { media_data, media_profiles }, raw, upload, saved, bytes }
```

The same options work on the class, and `settings` can be an inline object instead
of `true` / a file path:

```js
const hd = new WinkHD({ settings: { feature: 'color-enhance', output: { download: false } } });
const res = await hd.render('photo.jpg');
```

High level HD path remains available:

```js
const hd = new WinkHD(); // or { settings: true }

const res = await hd.hdFile('video.mp4', { out: 'out.mp4' });
```

Lower level pieces remain available:

```js
const up = await hd.upload('video.mp4'); // -> { url, storage, policy }
const res = await hd.process(up.url, { // -> { msgId, result, raw }
  operations: [{ kind: 'quality', level: 1 }, { kind: 'denoise', level: 2 }],
  onProgress: (p, n) => console.log(n, p.error_code),
});
await hd.download(res.result.media_data, 'out.mp4');
await hd.query(res.msgId);

// standalone helpers
sign('/builtin_material/localize', ['a', 'b'], '6363893335161044992');
```

Types ship in `dist/types/index.d.ts` (source: `src/index.d.ts`); `WinkHD` accepts
every option from `settings.json` plus the `VesdkClient` options. Runnable examples
for each entry point live in [`examples/`](examples/README.md).

## Files

| file | purpose |
|---|---|
| `src/sig.js` | signer (MD5 + hex nibble swap), port of `libnativeff.so` |
| `src/secrets.js` | 108 `clientId → secret` pairs from the native table |
| `src/api.js` | `VesdkClient` for `vesdk.meitu.com` |
| `src/delivery.js` | delivery body builder (`type`, `quality_ai_params`, `ext_params`) |
| `src/upload.js` | Wink upload flow (`upload/policy` → Qiniu / OSS SigV4) |
| `src/hd.js` | delivery → poll → result → download, with throttle retry |
| `src/settings.js` | settings.json loader (JSONC), validation, options normalization |
| `src/cli.js` | CLI implementation (built to `dist/esm/cli.js` and `dist/cjs/cli.cjs`) |
| `src/features.js` | named standalone features: wire type, media kind, params, gears |
| `src/media.js` | local media facts for delivery fields (JPEG/PNG header, MP4 `moov`) |
| `settings.json` | render settings, documented in place |
| `src/gid.js` | Teemo/UGTR device registration: `mintGid()` issues the `gid` that keeps 1999 rare |
| `cli.js` | repo CLI wrapper that runs `dist/esm/cli.js` |
| `dist/` | build output for ESM, CommonJS, types and default settings |
| `scripts/build.mjs` | builds `dist/esm` and `dist/cjs`, copies types/settings, writes `dist/esm/package.json` |
| `test/` | offline tests for both builds, CLI, delivery, settings and media parsing |
| `tools/vesdk_sig.py` | independent Python implementation used for cross-validation |
| `src/index.js` | module entry point (ESM source, named + default exports) |
| `src/index.d.ts` | type declaration source (copied to `dist/types/index.d.ts`) |
| `docs/` | full reverse-engineering documentation (see [docs/README.md](docs/README.md)) |
| `docs/LIMITS.md` | duration / size / throttling limits, with measurements |

## Verification

* the signer matches the Python reference on 50 random inputs (0 mismatches),
  and is accepted by the live server (`code:0`);
* `type=22` without `quality_ai_params` is rejected (`invalid quality_ai_params`),
  with `{"1":{}}` it is accepted - matching the Java branch that only fills the
  parameter for `CloudType.AI_REPAIR`;
* full guest run: upload → delivery → query → 1080×1080 result.

## Limits

Short version: **no duration or file-size limit was observed** on the API for guests.
Full measurements are in [`docs/LIMITS.md`](docs/LIMITS.md).

| limit | enforced? | note |
|---|---|---|
| duration, HD | no | 11.7 s and 65 s clips both returned results |
| duration, AI超清 (level 4) | no | the app shows a 2 s free cap (`exclusive_func_duration_limit`); the API returned a 65 s result anyway |
| file size | no | 143 MiB upload accepted, delivery returned a 132 MiB result |
| per-device rate | yes | `error 1999` for unregistered ids; `mintGid()` registers one, and `deliverWithRetry` renews automatically |
| worker reachability of `source_url` | yes | `error 21202`; upload through Wink's own storage |

The `online_switch` values the app uses (`cloud_service_max_duration_config`,
`exclusive_func_duration_limit`) are readable with `node cli.js online_switch`.

## Not done / caveats

* `ai_repair` is the verified HD path; the standalone features in
  [`docs/18-free-features.md`](docs/18-free-features.md) were each verified end to
  end, while `pro` (`type=124`/`212`) and `quality_hd` (`type=1`) are implemented
  but unverified. Features that still need extra input (masks, materials, style
  params) are listed in `docs/18`.
* Tested inputs: 11.7 s / 65 s and up to 143 MiB. Very long clips (hours) and
  the `max_duration` figures were not pushed to their edge.
* No account is needed, and no quota is consumed, but a device id the server has
  never seen is served from a small pool (`1999`). `mintGid()` registers one, after
  which nearly every delivery is accepted.
* `src/gid.js` is on the request path now: `mintGid()` is what makes the `gid`.

## Documentation

The full reverse-engineering write-up lives in [`docs/`](docs/README.md):

| | |
|---|---|
| [01 Overview](docs/01-overview.md) | what this does, the feature, verified vs not |
| [02 Artifact and tooling](docs/02-artifact-and-tooling.md) | the APK, binaries, hashes, toolchain |
| [03 Request signing](docs/03-request-signing.md) | the native signer, derived from scratch |
| [04 Secret table](docs/04-secret-table.md) | all 108 `clientId → secret` pairs |
| [05 API reference](docs/05-api-reference.md) | endpoints, params, responses |
| [06 Delivery](docs/06-delivery.md) | every delivery field and how `type` is chosen |
| [07 Upload](docs/07-upload.md) | `upload/policy` → Qiniu/OSS |
| [08 Cloud task lifecycle](docs/08-cloud-task-lifecycle.md) | UI → task → request → result |
| [09 Identity and guest access](docs/09-identity-and-guest.md) | `client_id`, `gid`, guest use |
| [10 Limits](docs/LIMITS.md) | duration, size, throttling, measurements |
| [11 Experiments](docs/11-experiments.md) | every live request and its result |
| [12 gid registration](docs/12-analytics-ugtr-protocol.md) | how the app registers a device and where each device field comes from |
| [13 Verification](docs/13-verification.md) | how correctness was established |
| [14 Glossary](docs/14-glossary.md) | obfuscated names decoded |
| [15 Images and videos](docs/15-images-and-videos.md) | both media paths side by side |
| [16 Progress](docs/16-progress.md) | what the server exposes while a task runs |
| [17 HD video pipeline](docs/17-hd-video-pipeline.md) | the app's chain from HD tap to result, and where 1999 comes from |
| [18 Standalone cloud features](docs/18-free-features.md) | the other render types, named features, and which work without an account |
| [19 Render options](docs/19-render-options.md) | the settings.json-shaped options object and named-feature CLI usage |

## Disclaimer

For research and interoperability only. It talks to third-party production services
without an account - use it responsibly and respect Meitu's terms of service. No
Wink code or assets are redistributed here; only the protocol behaviour was
reimplemented.

MIT © Nixel
