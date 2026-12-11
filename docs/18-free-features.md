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
| super resolution 超清 | 5 | 6 | video/photo | video 1080p, photo 1080×1080 |
| denoise 降噪 | — | 8 | photo | result returned |
| face advanced 面部增强 | — | 91 | photo | **2160×2160** |

Measured sizes, for reference: color enhance video 19.4 MB (1080p), defogging
27.1 MB (1080p), AI draw 0.50 MB (2880×2880), face advanced 0.49 MB (2160×2160),
super photo 0.15 MB (1080×1080).

## Needs extra input

| feature | `type` | what it wants |
|---|---|---|
| color unify, photo | 165 | a valid `style` (sent as `formula_style`); without it the server answers `传参异常style: 不存在` |
| AI manga / cartoon | 21 | `userboxes` (face boxes); without it: `传递userboxes参数异常` |
| 3D photo | 4 | a supported source; plain JPEG gives `23201 UNSUPORT_FORMAT` |
| cut out / matting | 44 | a supported source; plain JPEG gives `20005 UNSUPORT_FORMAT` |
| flicker free | 23 | nothing extra, but the feature queue answers `功能太火爆了` (its own busy message) under load |
| denoise, video | 7 | plain video gives `20014 NOT_FOUND` |
| old photo repair | 45 | accepted, but still running after 40 s |
| night enhance, video | 20 | accepted, still running after 40 s |

Extra form fields can be passed with `params`:

```js
buildDelivery('plain', url, { type: '165', params: { formula_style: '…' } });
```

## Notes

* The `type` table comes from `CloudType`'s constructor
  (`new CloudType(name, id, pollingType, uri)`), listed in
  [06 — Delivery](06-delivery.md).
* `media_progress_tips` and the numeric ETA behave as in
  [16 — Watching render progress](16-progress.md): photos get a real
  `predict_elapsed`/`remaining_elapsed`, video paths report zeros.
* These runs used the same `gid` handling as HD: a registered device id, renewed
  automatically by `deliverWithRetry` when the queue answers `1999`.
