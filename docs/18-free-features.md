# 18 — Standalone cloud features

Besides HD (`ai_repair`), the vesdk render queue exposes the individual editing
features the app offers. Each is one `POST /meitu_ai/delivery` with a different
wire `type` — the polling type from `CloudType` — and most of them work **without an
account**, exactly like HD.

All of the results below were produced live with a registered `gid`.

## Running one

`buildDelivery('plain', url, { type })` sends only the wire type, `source_url` and
`media_info`, which is what these features expect (no `quality_ai_params`). The CLI
exposes it as `--scenario plain --type <n>`:

```sh
node cli.js hd-file foto.jpg --photo --scenario plain --type 12    # AI draw
node cli.js hd-file clip.mp4          --scenario plain --type 9    # color enhance
```

From the module:

```js
const res = await hd.process(up.url, { scenario: 'plain', type: '12' });
```

## Works without an account

| feature | `type` video | `type` photo | input | result |
|---|---|---|---|---|
| AI repair (HD) | 22 | 23 | video/photo | video 1080p, photo 2880×2880 |
| AI repair pro | 124 | 124 | video/photo | same |
| color enhance 色彩增强 | 9 | 10 | video/photo | video 1080p, photo 720 |
| color unify 色彩统一 | 13 | — | video | 1080p |
| defogging 去雾 | 43 | — | video | 1080p |
| AI draw 绘画 | — | 12 | photo | 2880×2880 |
| night enhance 夜景增强 | 20 | 19 | photo | 720, adds `denoise_level` |

`20` is the video variant of night enhance and is listed under "needs extra
input" below; only `19` (photo) was observed completing.
| super resolution 超清 | 5 | 6 | video/photo | video 1080p, photo 1080×1080 |
| denoise 降噪 | — | 8 | photo | result returned |
| face advanced 面部增强 | — | 91 | photo | **2160×2160** |

Measured sizes, for reference: color enhance video 19.4 MB (1080p), defogging
27.1 MB (1080p), AI draw 0.50 MB (2880×2880), face advanced 0.49 MB (2160×2160),
super photo 0.15 MB (1080×1080).

## Needs extra input

The wire contract for a delivery is fixed — 44 form fields, all of them built by
`RealCloudHandler` (see [06 — Delivery](06-delivery.md)). What differs per
feature is *which* of those fields must be non-empty. Everything listed below was
established by reading the delivery builders and then retrying the type until the
queue stopped parking the task; the failures quoted are the actual server answers.

| feature | `type` | field it needs | what happens without it |
|---|---|---|---|
| old photo repair | 45 | `workflow_params` (JSON, see below) | task is parked: `29901` forever, `pull_timestamp` stays `0` |
| AI manga / cartoon | 21 | `formula_type` + `formula_effect_type` + `formula_style`, all from `/meitu_ai/ai_cartoon_template` | `20001 ALGO_MODEL_CRASH` |
| 3D photo | 4 | `material_id` plus the `parameter` map from that material's bundled `param.json`, and `vip_material` | `23201 UNSUPORT_FORMAT`; the app builds the task in `j0i.L1()` and copies `param.json`'s `parameter` map into the extra fields |
| cut out / matting | 44 | nothing known yet | `20005 UNSUPORT_FORMAT` after 150–700 ms of algorithm time |
| color unify, photo | 165 | nothing known yet — see the note on `formula_style` | `传参异常style: 不存在` only when a bogus `formula_style` is sent; with no extra fields the task is parked like 45 |
| denoise, video | 7 | nothing known yet | `20014 NOT_FOUND` |
| flicker free | 23 | nothing known yet | `功能太火爆了` (its own busy message) under load |

`workflow_params` for old photo repair is `WorkflowParams.toJsonString()`, whose
keys are `auto_fix`, `basic_repair`, `color_repair`, `effect_type`,
`picture_correct`, `scratch_repair`, `super_resolution`. The app's "Auto" mode
sends `{"auto_fix":1,"basic_repair":1,"super_resolution":1}`; the manual mode
sends the three repair toggles as `0`/`1` and no `auto_fix`.

Sending it moves the task from the parked state to a running one, but every image
tried so far (822×1200 and 1644×2400, with and without a populated `media_info`)
still ends in `20001 ALGO_MODEL_CRASH` at `alg_process_time = 0`; the algorithm
itself never starts, so at least one more field is still missing.

For cut out the input format is *not* the problem: progressive and baseline JPEG
and PNG all give the same `UNSUPORT_FORMAT`.

### Fields that are easy to blame wrongly

`formula_style`, `formula_type` and `formula_effect_type` are only ever set for
`AI_MANGA`/`AI_LIVE` (from `CloudTask.n`/`.o`) and `AI_GENERAL`/`AI_POPULAR` (from
their `AiGeneralTaskParams`/`AiPopularTaskParams`) — AI manga does use them, but
color unify does **not**, so sending a `formula_style` there is noise that earns a
`传参异常style: 不存在`. `userboxes` is only set for `VIDEO_ELIMINATION` level 2
and cloud type `42` level 4: it is an AI-removal field, not an AI-manga one.

AI manga's three formula values are server data, not constants: the app fetches
them from `/meitu_ai/ai_cartoon_template?style=…` (`AiCartoonFormulaData.getFormulaType()`,
`.getStyle()`, `.getMd5()`). For a guest id in this app version and region it
returns `"items": []`, and `/meitu_ai/ai_cartoon_init` reports `total_num: 0`, so
that endpoint cannot be driven from outside the app at all right now.

### Parked is not the same as processing

A queued task answers `29901` either because the worker is busy or because it was
never dispatched at all. The query response tells them apart:
`biz_performance_data.pull_timestamp` and `predict_elapsed` stay `0` while the
task is parked, and `duration.alg_process_time` only becomes non-zero once a
worker actually starts. A run that has been "processing" for minutes with all
three still zero will never finish — resend with the right fields instead of
waiting.

### VIP gating happens before delivery

The in-app Super Resolution page offers Original / 1080P / 2K / 4K; picking 2K or
4K on a non-VIP account (the emulator's account reports `is_vip: false`,
`client_country_code: US`) opens the subscription paywall and no delivery request
is ever made. The API has no such gate for the levels that are free.

Extra form fields can be passed with `params`:

```js
buildDelivery('plain', url, { type: '165', params: { formula_style: '…' } });
```

## Notes

* The `type` table comes from `CloudType`'s constructor
  (`new CloudType(name, ordinal, id, protocol)`) — the third argument is the id
  and is what goes on the wire as `type`, the second is just the enum ordinal and
  is easy to mistake for it (`AI_REPAIR` is ordinal 15 but id 14, and its actual
  wire type is 22 or 23, chosen by the editor page). The full list is in
  [06 — Delivery](06-delivery.md).
* `media_progress_tips` and the numeric ETA behave as in
  [16 — Watching render progress](16-progress.md): photos get a real
  `predict_elapsed`/`remaining_elapsed`, video paths report zeros.
* These runs used the same `gid` handling as HD: a registered device id, renewed
  automatically by `deliverWithRetry` when the queue answers `1999`.
