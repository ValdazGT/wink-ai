# 18 — Standalone cloud features

Besides HD (`ai_repair`), the vesdk render queue exposes the individual editing
features the app offers. Each is one `POST /meitu_ai/delivery` with a different
wire `type`, and most of them work **without an account**, exactly like HD.

## Where the wire `type` comes from

`type` is the app's **polling type** (`gd5.m(task)` = `P0.getPollingType()`), and
that value comes from two different places depending on how old the feature is:

* **Legacy gears** hard-code it as `CloudType.getId()` — super resolution, denoise,
  night enhance, color enhance. `VIDEO_SUPER_PIC` is id 6, so `type=6` is super
  resolution for photos.
* **Newer, server-configured gears** take it from the server. `VideoSceneAi.aiType`
  and the old-photo level data both end up in `P0.setPollingType(...)`, and those
  numbers are `function_type` from **`GET /subscribe/func_list`** — old photo
  repair is 174 there, color unify 12, video defog 58.

So the catalog is the right place to *look for* candidates, but the number that
actually goes on the wire is whichever the page sets, and the two spaces overlap
without meaning the same thing: `6` is "3D照片 / 免费素材" in the catalog and
"super resolution photo" on the wire. A number that exists in only one of the two
spaces either parks the task or quietly runs something else.

### Getting the catalog

```sh
node cli.js func_list        # 25 KB, 193 entries, no account needed
```

```json
{"id":65401,"module":"夜景提升","gear":"中档","function_type":14,
 "function_code":"wink.night_view_MED","function_mode":1}
```

`id` is the function/material id the app also uses as `material_id`; `gear` is the
level; `function_type` is the candidate wire type.

## Verified working without an account

Every row was run end-to-end from this client (upload → delivery → poll →
download) with a minted guest `gid`, and the result file was inspected to confirm
what came back.

| feature | `type` | extra fields | result |
|---|---|---|---|
| AI repair (HD) | 22 / 23 | `quality_ai_params` | see [17](17-hd-video-pipeline.md) |
| 分辨率修复 / AI 超清 (photo) | **6** | `sr_mode` 1–4 | 1024×1536 → 1080×1620 / 1440×2160 / 2160×3240 / **4320×6480** |
| 分辨率修复 1080P (video) | **4** | `sr_mode`, video media fields | MP4 |
| 老照片修复 | **174** | — (`workflow_params` optional) | JPEG, same size as source |
| 色调统一 (color unify) | **12** | — | JPEG, 3.33× upscale |
| 色彩增强 | **11** | — | JPEG |
| 夜景提升 中档 | **14** | — | JPEG |
| 噪点消除 低档 | **8** | — | JPEG |
| 视频抠像 (cut out) | **44** | video media fields | MP4 |
| 去频闪 | 23 | video media fields | type accepted, queue refused at test time |
| 视频除雾 | 58 | video media fields | same |

## Video features need the video media fields

A video delivery that omits them is accepted and then **parked forever** — the
same silent failure as a wrong `type`. The map is `CloudTask.W()` and it goes into
the extra form fields, not into `media_info`:

| field | source |
|---|---|
| `width`, `height` | stream size |
| `duration` | milliseconds |
| `fps` | `y5e.b(frameRate)` |
| `frames` | duration × fps |
| `size` | file bytes |
| `orientation_tag` | container/EXIF rotation |

`type 44` (cut out) went from "parked, never dispatched" to a finished MP4 purely
by adding these five fields to a request that already had `width`/`height`/`size`.
Photos use the shorter `CloudTask.V()` set: `width`, `height`, `size` (plus
`max_width`/`max_height`), and the photo features above do not even need that.

## Cut out is a video feature

`HumanCutoutCloudTaskTaskHelper.a(VideoClip)` builds
`new CloudTask(CloudType.CUT_OUT_SEGMENT, 1, …, videoClip, …)` and never calls
`setPollingType`, so the wire type is `CUT_OUT_SEGMENT.getId()` = 44 and the input
must be a clip. Sending a photo to 44 is what produced the earlier
`UNSUPORT_FORMAT` park: the gear is 视频抠像, not image matting.

`sr_mode` is `cloudTask.i` and is also written to `cloudLevel`; it selects the
super-resolution gear, so a photo can be taken straight to 4K–8K from the API even
though the app asks for a VIP subscription before it will request 2K or 4K.

Results arrive as a URL in `media_info_list[0].media_data`. Occasionally that
string is a JSON blob with `width`/`height` instead of a URL, so parse defensively.

## Not working yet

| feature | `type` tried | what the server says | reading |
|---|---|---|---|
| AI超清-图片 | 32 | `23205 UNSUPORT_FORMAT` | wants something beyond `sr_mode` + the media fields; not identified |
| 自动抠像 (the other gear) | 62 | `base_model_name不能为空`, then `story_info不能为空` | neither string exists in any dex of this build, so the app never sends them: 62 is not a gear this version can drive |
| AI绘画 | 33 | parked | needs a drawing-style material |
| 3D照片 | 6, 25 | 6 renders super resolution instead | its extra fields come from a material bundle (below); the delivery number is still unidentified |
| 老照片 gear 2 | 174 | works | both 69201 and 69202 report 174 |

`CloudType`'s own id for old photo repair (45) is *not* a delivery type — 174 is
what the server answers to, and 45 is an image-to-video gear.

## Material-driven features

Some features are not parameterised by hand — their extra fields come from a
downloadable **material bundle**:

1. `GET /material/photo_3d_category` → `category_list[].cid`
2. `GET /material/photo_3d_list?cid=…&count=…` → `item_list[]` with `material_id`,
   `zip_url`, `extra_info.ai_type`, `width`/`height`
3. download `zip_url`; it contains a `param.json` whose `parameter` object is the
   extra form-field map, plus a `configuration.plist` describing the effect
4. send those keys as delivery fields (`--params k:v,…`) together with
   `material_id` from the bundle

`j0i.L1()` does exactly this for 3D photo: `cloudTask.H.putAll(paramJson.getParameter())`.
The 3D-photo "扩展(5张推远)" bundle, for instance, carries
`{"parameter":{"out_num":5,"out_type":"out"}}`.

The catalog and the bundles are plain public URLs — no account is involved.

## Fields that are easy to blame wrongly

* `formula_style` / `formula_type` / `formula_effect_type` are built only for
  `AI_MANGA` / `AI_LIVE` / `AI_GENERAL` / `AI_POPULAR`, from server formula data.
  Color unify does **not** use them; sending one earns `传参异常style: 不存在`.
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
is ever made. The API has no such gate — `type=6` with `sr_mode` 2–4 renders
straight away.

## Notes

* `--scenario plain --type <n>` is how the CLI reaches these; `--params k:v,…`
  adds the extra form fields, e.g.
  `--params sr_mode:3` or `--params material_id:628059594`.
* `media_progress_tips` and the numeric ETA behave as in
  [16 — Watching render progress](16-progress.md): photos get a real
  `predict_elapsed`/`remaining_elapsed`, video paths report zeros.
* Runs use the same `gid` handling as HD: a minted device id, renewed
  automatically by `deliverWithRetry` when the queue answers `1999`.
* `media_info` may stay `{}`. The app additionally sends `width`, `height` and
  `size` (and for video `duration`, `fps`, `frames`, `orientation_tag`) as extra
  form fields from `CloudTask.i0`; the verified features do not require them.