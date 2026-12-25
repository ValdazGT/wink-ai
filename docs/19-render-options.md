# 19 - Render options for the module

`settings.json` holds the default configuration. `render()` takes the same shape
as an **options object**, so a script can pass everything `settings.json` carries
(or a single `feature` key) without touching a file.

## One-call render

```js
import { render } from 'wink-ai';

const res = await render('photo.jpg', {
  feature: 'super-res',
  gear: '4k',
  output: { download: true, file: 'photo-4k.jpg' },
  poll_ms: 5000,
});
```

`render` (or `new WinkHD().render(input, options)`) accepts:

* a local path (`'photo.jpg'`) - uploaded through Wink's own storage first;
* an `http(s)` URL - used directly as `source_url`;
* a `Buffer` / `Uint8Array` / `ArrayBuffer` - uploaded directly, with JPEG/PNG/MP4
  type detected from the bytes and media fields parsed from the buffer;
* `{ path }`, `{ url }`, or `{ buffer, filename?, mime? }` - explicit.

Everything in `options` uses the `settings.json` names, including the nested
groups; the flat camelCase names (`pollMs`, `openDegree`, `uploadType`, …) are
still accepted for callers that used the earlier API.

## The options object

These are the same keys `settings.json` documents in place:

```js
{
  scenario: 'ai_repair',
  operations: [{ kind: 'quality', level: 1 }],
  open_degree: null,
  video: true,
  media_info: '{}',
  j420_trans: 0,

  feature: '',
  gear: '',
  params: {},

  upload: {
    type: '',
    provider: 'qiniu',
    app_version: '3.22.5',
    filename: '',
    mime: '',
  },

  client_id: '1189857476',
  sign_id: '6363893335161044992',
  token: null,
  gid: '',
  gid_auto_rotate: true,

  poll_ms: 5000,
  timeout_ms: 900000,
  retries: 6,

  input: { path: '', url: '' },
  output: { download: true, file: 'out.mp4' },
}
```

`settings.json` documents what each key does in place; the names are the same.

When `feature` is present it wins over `scenario`/`type`/`video`: the resolver
fills `scenario: 'plain'`, the feature's wire `type`, its media kind, and its
default `params`, then merges `gear` and your own `params` on top. Extra form
fields go in `params` as an object, or as a `"sr_mode:2,material_id:123"` string.

Precedence: explicit options > constructor options > `settings` object/file.

## Constructor with an inline settings object

```js
import { WinkHD } from 'wink-ai';

const hd = new WinkHD({ settings: { gid: '17705903829546849', output: { download: false } } });
```

`settings` may be `true` (load `./settings.json`), a path to a JSON/JSONC file,
or an inline object.

## Named features

```js
import { featureList, render } from 'wink-ai';

console.log(featureList().map((f) => f.key)); // keys, wire type, media, gears
await render('photo.jpg', {
  feature: 'super-res',
  gear: '2k',
  output: { download: true, file: 'photo-2k.jpg' },
});
await render('clip.mp4', {
  feature: 'frame-interpolation',
  output: { download: true, file: 'clip-60fps.mp4' },
});
await render(fs.readFileSync('blurry.jpg'), {
  feature: 'high-blur-restore',
  output: { file: 'clean.jpg' },
});
await render('game.jpg', { feature: 'game-repair' });
await render('concert.jpg', { feature: 'concert' });
await render('anime.jpg', { feature: 'animation' });
await render('product.jpg', { feature: 'product' });
await render('chart.jpg', { feature: 'chart-text' });
await render('old.jpg', { feature: 'old-photo' });
await render('anime.mp4', { feature: 'anime-video' });
await render('concert.mp4', { feature: 'concert-video' });
await render('product.mp4', { feature: 'product-video' });
await render('clip.mp4', {
  feature: 'ai-uhd-video',
  output: { file: 'clip-uhd.mp4' },
});
```

Equivalent long form without the registry:

```js
await render('photo.jpg', {
  scenario: 'plain',
  type: 6,
  params: { sr_mode: 2 },
});
```

`render` reads `width`/`height`/`size` (and for video `duration`, `fps`, `frames`,
`orientation_tag`) from the local file with `src/media.js` and adds them to the
delivery fields when the scenario is `plain` or a feature is set. Explicit
`params` values win over the measured ones. When the input is an `http(s)` URL
there is no local file, so pass those fields in `params` for video features.

## Results

Every render call resolves to the same object:

| field | meaning |
|---|---|
| `msgId` | the task id, usable with `query`, `progress`, `queryBatch` |
| `fields` | the exact delivery form fields that were sent |
| `result` | `media_info_list[0]` (`media_data` URL, `media_profiles`, …) |
| `raw` | the full final `/meitu_ai/query` response |
| `upload` | `{ url, storage, policy }` when a local file was uploaded |
| `saved` / `bytes` | present when the result was downloaded to `output.file` |

## Relationships between the entry points

| call | does |
|---|---|
| `render(input, options)` / `hd.render` | one-call: upload if needed, deliver, poll, optionally download |
| `hdFile(path, options)` | same pipeline without the input normalization |
| `hd(url, options)` | process an already reachable URL |
| `process(url, options)` | delivery + polling only |
| `upload(path, options)` | upload only |
| `delivery(fields)` | one raw `POST /meitu_ai/delivery` |

The low-level helpers (`buildDelivery`, `deliverWithRetry`, `sign`, upload calls)
are exported as well; see `dist/types/index.d.ts` for their signatures, and
[`examples/`](../examples/README.md) for a runnable script per entry point.
