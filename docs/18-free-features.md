# 18 — Standalone cloud features

Besides HD (`ai_repair`), the vesdk render queue exposes the individual editing
features the app offers. Each is one `POST /meitu_ai/delivery` with a different
wire `type`, and most of them work **without an account**, exactly like HD.

## The wire `type` comes from the server catalog

This is the part that is easy to get wrong, and getting it wrong is silent: a
`type` that exists but means something else runs the *wrong feature*, and a `type`
that does not exist is parked in the queue forever.

`type` is `function_type` from **`GET /subscribe/func_list`**, not
`CloudType.getId()`. The catalog is fetched without an account and is the source
of truth for which numbers exist:

```sh
node cli.js func_list        # 25 KB, 193 entries
```

Each entry looks like this — `id` is the *function/material* id (what the app
passes as `material_id` or uses to pick a menu item), `function_type` is the
number that goes on the wire, and one module can have several gears, each with
its own `function_type`:

```json
{"id":65401,"module":"夜景提升","gear":"中档","function_type":14,
 "function_code":"wink.night_view_MED","function_mode":1}
```

`CloudType`'s id is a *different* numbering and only coincides sometimes.
`AI_REPAIR` is `CloudType` id 14 but its wire type is 22 (video) / 23 (photo);
`CUT_OUT_SEGMENT` is 44 in `CloudType` but the catalog's cutout is 62; old photo
repair is 45 in `CloudType` and **174** in the catalog. Sending the `CloudType`
id for those returns a result from an entirely unrelated feature (44 is
"AI图生视频 4秒 快速变高清", 45 is "AI图生视频 8秒 快速变高清").

### Catalog extract (verified live)

| `type` | module / gear | function id | `function_code` |
|---|---|---|---|
| 1 | 分辨率修复 / 2K, 4K | 62901, 62902 | `wink.super_res_2K` / `_4K` |
| 2 | 画质修复 / 高清 | 63001 | `wink.img_quality_hd` |
| 3 | 视频补帧 / 中档, 高档 | 62000, 62003 | |
| 4 | 分辨率修复 / 1080P | 62903 | `wink.super_res_1080P` |
| 5 | 去水印 / 一键去印 | 63301 | `wink.eraser_auto` |
| 6 | 3D照片 / 免费素材 | 62801 | |
| 7 | 噪点消除 / 中档, 高档 | 63202, 63203 | |
| 8 | 噪点消除 / 低档 | 63201 | |
| 9 | 画质修复 / 超清 | 63002 | `wink.img_quality_qhd` |
| 10 | 画质修复 / 人像增强, 极致 | 63003, 63029 | |
| 11 | 色彩增强 | 64901 | |
| 12 | 色调统一 | 65201 | |
| 13 | 夜景提升 / 高档 | 65402 | `wink.night_view_HI` |
| 14 | 夜景提升 / 中档 | 65401 | `wink.night_view_MED` |
| 15 | 去水印 / 文字消除 | 63302 | `wink.eraser_text` |
| 16 | 全能修复 / 基础 | 65501 | |
| 18 | ai动漫 | 65601 | |
| 23 | 去频闪 | 66901 | |
| 25 | 3D照片 / 付费素材 | 62802 | |
| 30 | 去水印 / 文字消除（自动） | 63305 | `wink.eraser_auto_text` |
| 32 | 画质修复 / AI超清-图片 | 63009 | |
| 33 | AI绘画 | 65302 | |
| 35 | 画质修复 / AI超清-视频 | 63010 | |
| 37 | 画质修复 / 图表文字修复 | 63012 | |
| 38 | 画质修复 / 商品图修复 | 63011 | |
| 50 | 画质修复 / 游戏修复 | 63015 | |
| 58 | 视频除雾 | 68601 | |
| 60 | 画质修复 / 动漫修复(图片) | 63016 | |
| 61 | 画质修复 / 动漫修复(视频) | 63017 | |
| 62 | 视频抠像 / 自动抠像 | 62702 | |
| 65 | 全能修复 / PRO-图片, 畸变校正 | 65502, 65515 | |
| 66 | 画质修复 / 高糊修复(图片) | 63021 | |
| 67 | 全能修复 / PRO-视频 | 65503 | |
| 73 | 画质修复 / 演唱会修复(图片) | 63025 | |
| 74 | 画质修复 / 演唱会修复(视频) | 63026 | |
| 88 | 画质修复 / 程度调整(视频) | 63028 | |
| 122 | 画质修复 / 运动模糊修复-低 | 63040 | |
| 124 | 调色 / 去灰 | 998703 | |
| 125 | 画质修复 / 影视级 | 63041 | |
| 126 | 画质修复 / 影视级-图片 | 63042 | |
| 153 | 色调统一 (second gear) | 65205 | |
| 165 | 调色 / 暗光修复中档 | 998705 | |
| 166 | 调色 / 暗光修复高档 | 998706 | |
| 167 | 调色 / 色彩增强 | 998709 | |
| 168 | 调色 / 噪点消除低档 | 998711 | |
| 169 | 调色 / 噪点消除中档 | 998712 | |
| 170 | 调色 / 噪点消除高档 | 998713 | |
| 174 | 老照片 / 老照片修复, 画质修复 | 69201, 69202 | |

Note that `165` is **not** color unify — it is 调色/暗光修复中档. Color unify is
`12` / `153`.

## Running one

`buildDelivery('plain', url, { type })` sends only the wire type, `source_url` and
`media_info`, which is what these features expect (no `quality_ai_params`). The CLI
exposes it as `--scenario plain --type <n>`:

```sh
node cli.js hd-file foto.jpg --photo --scenario plain --type 12    # 色调统一
node cli.js hd-file foto.jpg --photo --scenario plain --type 174   # 老照片修复
node cli.js hd-file clip.mp4          --scenario plain --type 58   # 视频除雾
```

From the module:

```js
const res = await hd.process(up.url, { scenario: 'plain', type: '12' });
```

## Verified working without an account

Every row below was run end-to-end from this client (upload → delivery → poll →
result URL) with a minted guest `gid`.

| feature | `type` | input | notes |
|---|---|---|---|
| AI repair (HD) | 22 / 23 | video / photo | the flagship path, see [17](17-hd-video-pipeline.md) |
| 画质修复 超清 | 9 | photo | |
| 色彩增强 | 11 | photo | |
| 色调统一 | 12 | photo | |
| 夜景提升 中档 | 14 | photo | |
| 噪点消除 低档 | 8 | photo | |
| 老照片修复 | 174 | photo | works with or without `workflow_params` |
| 3D照片 (free gear) | 6 | photo | pass `material_id` from the material list, see below |

Results come back as a URL in `media_info_list[0].media_data` (occasionally a JSON
blob with `width`/`height`, so parse defensively).

## Not yet working, and why

| feature | `type` | what the server says | what it means |
|---|---|---|---|
| 分辨率修复 / AI超清 | 4, 32 (and 1) | `23201` / `23205 UNSUPORT_FORMAT` | the super-resolution gears reject the source outright, even with `sr_mode`, `width`/`height`/`size` and a populated `media_info`. HD repair (22/23) already covers upscaling, so this is a nice-to-have. |
| 视频抠像 / 自动抠像 | 62 | HTTP 400 `base_model_name不能为空` | an algorithm parameter that does not exist anywhere in the app — it is server-side material data, so this gear is closed to an outside caller |
| AI绘画 | 33 | parked (`29999`/timeout) | needs the drawing-style material |
| 视频除雾 / 去频闪 | 58 / 23 | intermittent `当前使用人数较多` | both types are accepted; the queue was saturated during the tests, retry later |

## Material-driven features

Some features are not parameterised by hand — their extra fields come from a
downloadable **material bundle**:

1. `GET /material/photo_3d_category` → `category_list[].cid`
2. `GET /material/photo_3d_list?cid=…&count=…` → `item_list[]` with `material_id`,
   `zip_url`, `extra_info.ai_type`, `width`/`height`
3. download `zip_url`; it contains a `param.json` whose `parameter` object is the
   extra form-field map, plus a `configuration.plist` describing the effect
4. send those keys as delivery fields (the CLI's `--params k:v,…`), with
   `material_id` set to the bundle's `material_id`

For example the 3D-photo "扩展(5张推远)" bundle carries
`{"parameter":{"out_num":5,"out_type":"out"}}`. This is what `j0i.L1()` does in the
app: `cloudTask.H.putAll(paramJson.getParameter())`.

Everything here is reachable without an account — the material catalog and the
bundles are plain public URLs.

## Fields that are easy to blame wrongly

* `formula_style` / `formula_type` / `formula_effect_type` are built only for
  `AI_MANGA` / `AI_LIVE` / `AI_GENERAL` / `AI_POPULAR`, from server formula data.
  Color unify does **not** use them; sending one earns
  `传参异常style: 不存在`.
* `userboxes` is only set for `VIDEO_ELIMINATION` level 2 and cloud type `42`
  level 4 — an AI-removal field, not an AI-manga one.
* `quality_ai_params` is built only when `CloudType == AI_REPAIR`; the standalone
  features reject it.

## Parked is not the same as processing

A queued task answers `29901` either because a worker is busy or because it was
never dispatched at all. The query response tells them apart:
`biz_performance_data.pull_timestamp` and `predict_elapsed` stay `0` while the task
is parked, and `duration.alg_process_time` only becomes non-zero once a worker
starts. A run that has been "processing" for minutes with all three still zero
will never finish — fix the request instead of waiting.

## VIP gating happens before delivery

The in-app Super Resolution page offers Original / 1080P / 2K / 4K; picking 2K or
4K on a non-VIP account (the emulator account reports `is_vip: false`,
`client_country_code: US`) opens the subscription paywall and no delivery request
is ever made. The API has no such gate for the gears that are free.

## Notes

* `media_progress_tips` and the numeric ETA behave as in
  [16 — Watching render progress](16-progress.md): photos get a real
  `predict_elapsed`/`remaining_elapsed`, video paths report zeros.
* These runs used the same `gid` handling as HD: a minted device id, renewed
  automatically by `deliverWithRetry` when the queue answers `1999`.
* `media_info` may stay `{}`. The app additionally sends `width`, `height` and
  `size` (and for video `duration`, `fps`, `frames`, `orientation_tag`) as extra
  form fields from `CloudTask.i0`; the features above do not require them.