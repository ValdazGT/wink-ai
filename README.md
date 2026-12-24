# wink-ai

Node.js client for **`vesdk.meitu.com`**, the cloud backend behind Wink's
**HD video / 画质修复 (AI repair)** and its standalone editing features: super
resolution, AI UHD photo, color enhance/unify, night enhance, denoise, old-photo
restore, text erase, frame interpolation, cut out and more. Reimplemented from
Wink 3.22.5. **Works without an account.**

The request signer is a clean-room port of the app's native signer
(`lib/arm64-v8a/libnativeff.so`). Uploads replay the app's own `upload/policy`
flow to Qiniu/OSS so the cloud worker can fetch the source file.

```js
import { render } from 'wink-ai';

const res = await render('clip.mp4', { level: 2, output: { file: 'out.mp4' } });
console.log(res.result.media_data);
console.log(res.result.media_profiles);
// 720x720 -> 1080x1080, 2.1 MB -> 26.8 MB, ~3 minutes
```

---

## Install

Node.js 18+ (uses global `fetch`). No runtime dependencies.

```bash
npm install wink-ai
```

From a clone:

```bash
git clone https://github.com/ValdazGT/wink-ai.git
cd wink-ai
npm install
npm run build
npm test
```

The package ships dual builds: `dist/esm` for `import` and `dist/cjs` for
`require`, plus TypeScript declarations in `dist/types`.

## Quick start

ESM:

```js
import { render, WinkHD } from 'wink-ai';

// Video HD (level 1) to local file
const video = await render('clip.mp4', { output: { file: 'clip_hd.mp4' } });
console.log(video.msgId, video.result.media_profiles);

// Photo AI UHD (2x upscale)
const photo = await render('photo.jpg', {
  feature: 'ai-uhd',
  output: { file: 'photo_uhd.jpg' },
});
```

CommonJS:

```js
const { render } = require('wink-ai');

render('https://host/clip.mp4', { level: 2, output: { download: false } })
  .then((res) => console.log(res.result.media_data));
```

Input can be a local file path (uploaded through Wink storage first), an
`http(s)` URL (used as `source_url`), or `{ path }` / `{ url }`.

## Features

Named features select the cloud function, wire `type`, media kind and default
form fields. Use `featureList()` to list them with title and gears.

```js
await render('photo.jpg', { feature: 'super-res', gear: '4k' });
await render('photo.jpg', { feature: 'old-photo-restore' });
await render('photo.jpg', { feature: 'text-erase' });
await render('clip.mp4', { feature: 'frame-interpolation' });
await render('clip.mp4', { feature: 'cutout' });
```

| feature | type | media | notes |
|---|---|---|---|
| `quality-hd` | 2 | photo | 2x HD |
| `ai-uhd` | 55 | photo | AI UHD ~2x (`classical=1`) |
| `super-res` | 6 | photo | gears `1080p`, `2k`, `4k`, `8k` |
| `portrait-enhance` | 10 | photo | portrait enhancement |
| `color-enhance` | 11 | photo | color boost |
| `color-unify` | 12 | photo | tone unify |
| `night-enhance` | 14 | photo | night boost |
| `denoise` | 8 | photo | noise removal |
| `text-erase` | 15 | photo | erase text |
| `concert-restore` | 73 | photo | concert photo restore |
| `face-hd` | 90 | photo | face HD |
| `head-wrap` | 91 | photo | head/shape fix |
| `cinematic-photo` | 126 | photo | cinematic photo |
| `de-gray` | 124 | photo | de-gray |
| `old-photo-restore` | 174 | photo | old photo repair |
| `night-enhance-video` | 13 | video | night boost for clips |
| `super-res-video` | 4 | video | gear `1080p` |
| `frame-interpolation` | 3 | video | frame interpolation |
| `color-enhance-video` | 9 | video | color boost for clips |
| `watermark-erase` | 5 | video | erase overlay/watermark |
| `expand-video` | 36 | video | outpainting for clips |
| `cutout` | 44 | video | human cut out |

Each feature also has aliases (`uhd-ai`, `old-photo`, `super-video`, `matting`,
…); see `src/features.js`. More catalog entries, raw wire types and the features
whose server contract is still unsolved are in
[docs/18-free-features.md](docs/18-free-features.md).

Low-level form selection:

```js
await render('photo.jpg', {
  scenario: 'plain',
  type: 6,
  params: { sr_mode: 2 },
});
```

## HD options

The default scenario is `ai_repair`. `level` selects the quality tier:

| level | meaning | video key | photo key |
|---|---|---|---|
| 1 | HD / 高清 | `1` | `2` |
| 2 | super-HD / 超清 | `11` | `12` |
| 3 | portrait / 人像增强 | `13` | `24` |
| 4 | AI ultra-HD / AI超清 | `54` | `55` |

Photo level 4 uses `type=55` with `classical=1`. `video: false` selects photo
upload policy and photo delivery type. Custom operations:

```js
await render('clip.mp4', {
  video: true,
  operations: [
    { kind: 'quality', level: 1 },
    { kind: 'denoise', level: 1 },
  ],
});
```

Options use the same names as `settings.json`; flat camelCase names (`pollMs`,
`openDegree`, `uploadType`, …) are also accepted. An options object can be
loaded from a file with `loadSettings(path)`, or a `WinkHD` instance can take
`{ settings: true | path | object }`.

Full option reference: [docs/19-render-options.md](docs/19-render-options.md).

## Progress

```js
import { render, watch, progressSnapshot, formatLine } from 'wink-ai';

await render('clip.mp4', {
  pollMs: 3000,
  onProgress: (snap, raw, n) => console.log(formatLine(snap, n)),
});

const hd = new WinkHD();
const res = await hd.hdFile('clip.mp4', {
  onProgress: (snap) => console.log(snap.state, snap.percent, snap.stages),
});
```

`watch(client, msgId, opts)` polls an existing task; `progressSnapshot` turns a
query response into state, percent, remaining time and stage names. Details in
[docs/16-progress.md](docs/16-progress.md).

## How it works

1. **Sign** each request: `md5(path + sorted(values) + secret(clientId) + sigTime)`
   with a nibble swap, using one of 108 embedded client secrets.
2. **Upload** with a signed `POST /upload/policy` to Qiniu/OSS.
3. **Deliver** a form to `POST /meitu_ai/delivery` with the media facts
   (`width`, `height`, `size`, and for video `duration`, `fps`, `frames`,
   `orientation_tag`) so the worker dispatches the task.
4. **Poll** `POST /meitu_ai/query` until `media_info_list` is present.
5. **Download** the result from the returned `sh.meituyun.com.cn` URL.

A guest `gid` is sent as a numeric string. If the queue answers `1999`
(throttled), the client mints a new device id with `mintGid()` and retries with
backoff.

## Limits and notes

* Works without an account; VIP gating (for example 2K/4K super resolution) is
  enforced in the app UI, not by the delivery API.
* Video tasks park forever unless the video timing fields are sent; `render`
  fills them from the local file automatically.
* Some catalog features still fail or park at the server; see
  [docs/LIMITS.md](docs/LIMITS.md) and [docs/18-free-features.md](docs/18-free-features.md).
* Request signing and gid handling are documented in
  [docs/03-request-signing.md](docs/03-request-signing.md) and
  [docs/09-identity-and-guest.md](docs/09-identity-and-guest.md).

## Documentation

| doc | topic |
|---|---|
| [01 Overview](docs/01-overview.md) | project layout and artifact |
| [03 Request signing](docs/03-request-signing.md) | signer algorithm and secrets |
| [05 API reference](docs/05-api-reference.md) | endpoints and client methods |
| [06 Delivery](docs/06-delivery.md) | delivery form and scenarios |
| [08 Task lifecycle](docs/08-cloud-task-lifecycle.md) | task creation, polling, errors |
| [15 Images and videos](docs/15-images-and-videos.md) | photo vs video differences |
| [16 Progress](docs/16-progress.md) | progress snapshots and stages |
| [18 Free features](docs/18-free-features.md) | standalone feature catalog |
| [19 Render options](docs/19-render-options.md) | options object and features |
| [LIMITS](docs/LIMITS.md) | known gaps and server limits |

## Repository layout

```
wink-ai/
├── settings.json             documented default options (JSONC)
├── src/                      source of truth
│   ├── index.js              public entry point
│   ├── sig.js                signer
│   ├── secrets.js            clientId -> secret table
│   ├── api.js                VesdkClient HTTP methods
│   ├── delivery.js           request body builder
│   ├── upload.js             policy -> Qiniu/OSS upload
│   ├── hd.js                 delivery -> poll -> download
│   ├── winkhd.js             WinkHD class and render()
│   ├── features.js           named feature registry
│   ├── media.js              local media header parser
│   ├── settings.js           settings loader/validator
│   ├── gid.js                guest device id minting
│   ├── progress.js           progress snapshots and formatLine
│   └── index.d.ts            TypeScript declarations
├── dist/                     built ESM, CJS, types, settings
├── examples/                 runnable module examples
├── test/                     offline tests (node --test)
├── tools/vesdk_sig.py        independent Python signer check
└── docs/                     detailed notes
```

## Tests

```bash
npm test
```

`pretest` builds `dist/` first, then runs the offline suite covering both ESM and
CJS entries, signer vector, settings, feature registry, delivery builders and
media parsing. Live examples are under `examples/`.

## License

MIT © Nixel. See [LICENSE](LICENSE).
