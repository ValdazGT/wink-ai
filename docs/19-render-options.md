# 19 — Render options for the module

`settings.json` is the CLI's configuration file. The module takes the same shape
as an **options object** instead, so a script can pass everything `settings.json`
carries (or a single `feature` key) without touching a file.

## One-call render

```js
import { render } from 'wink-hd';

const res = await render('photo.jpg', {
  feature: 'super-res',          // key from `node cli.js features`
  gear: '4k',                    // 1080p | 2k | 4k | 8k
  output: { download: true, file: 'photo-4k.jpg' },
  poll_ms: 5000,
});
```

`render` (or `new WinkHD().render(input, options)`) accepts:

* a local path (`'photo.jpg'`) — uploaded through Wink's own storage first;
* an `http(s)` URL — used directly as `source_url`;
* `{ path }` / `{ url }` — explicit.

Everything in `options` uses the `settings.json` names, including the nested
groups; the flat camelCase names (`pollMs`, `openDegree`, `uploadType`, …) are
still accepted for callers that used the earlier API.

## The options object

These are the same keys `settings.json` documents in place:

```js
{
  scenario: 'ai_repair',              // ai_repair | pro | quality_hd | plain
  operations: [{ kind: 'quality', level: 1 }],
  open_degree: null,                  // strength for quality level 3
  video: true,                        // true = video (22), false = photo (23)
  media_info: '{}',
  j420_trans: 0,

  feature: '',                        // named standalone feature (sets scenario/type/video/params)
  gear: '',                           // feature gear, e.g. super-res: 1080p | 2k | 4k | 8k
  params: {},                         // extra delivery form fields, e.g. { sr_mode: 2 }

  upload: {
    type: '',                         // derive from the file when empty
    provider: 'qiniu',                // qiniu | oss
    app_version: '3.22.5',
    filename: '', mime: '',
  },

  client_id: '1189857476',
  sign_id: '6363893335161044992',
  token: null,
  gid: '',
  gid_auto_rotate: true,

  poll_ms: 5000,
  timeout_ms: 900000,
  retries: 6,

  input: { path: '', url: '' },       // used when render is called without an input
  output: { download: true, file: 'out.mp4' },
}
```

When `feature` is present it wins over `scenario`/`type`/`video`: the resolver
fills `scenario: 'plain'`, the feature's wire `type`, its media kind, and its
default `params`, then merges `gear` and your own `params` on top. Extra form
fields can also be given as a `"sr_mode:2,material_id:123"` string — the same
syntax the CLI uses with `--params`.

Precedence: explicit options > constructor options > `settings` object/file.

## Constructor with an inline settings object

```js
import { WinkHD } from 'wink-hd';

const hd = new WinkHD({ settings: { gid: '17705903829546849', output: { download: false } } });
```

`settings` may be `true` (load `./settings.json`), a path, or an inline object.
The CLI path is unchanged: `node cli.js ... --settings file.json` plus flags.

## Named features on the CLI

```sh
node cli.js features                          # list keys, wire type, media, gears
node cli.js render photo.jpg --feature super-res --gear 2k --out photo-2k.jpg
node cli.js render clip.mp4 --feature frame-interpolation --out clip-60fps.mp4
node cli.js hd-file photo.jpg --feature text-erase --dry-run
```

Equivalent long form without the registry:

```sh
node cli.js render photo.jpg --scenario plain --type 6 --params sr_mode:2
```

`hd-file` and `render` read `width`/`height`/`size` (and for video `duration`,
`fps`, `frames`, `orientation_tag`) from the local file with `src/media.js` and
add them to the delivery fields when the scenario is `plain` or a feature is set.
Explicit `--params` values win over the measured ones. With `hd <url>` there is no
local file, so pass the fields in `params` for video features.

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
are exported as well; see `index.d.ts` for their signatures, and
[`examples/`](../examples/README.md) for a runnable script per entry point.
