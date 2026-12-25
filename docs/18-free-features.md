# 18 - Standalone cloud features

Besides HD (`ai_repair`), the vesdk render queue exposes the individual editing
features the app offers. Each is one `POST /meitu_ai/delivery` with a different
wire `type`, and most of them work **without an account**, exactly like HD.

The named registry used by the module is `src/features.js`. Every
entry there was run end-to-end from this client; the rest of the catalog and the
open questions are listed below.

## Where the wire `type` comes from

`type` is the app's **polling type** (`gd5.m(task)` = `P0.getPollingType()`), and
that value comes from two different places depending on how old the feature is:

* **Legacy gears** hard-code it as `CloudType.getId()` - super resolution, denoise,
  night enhance, color enhance. `VIDEO_SUPER_PIC` is id 6, so `type=6` is super
  resolution for photos.
* **Newer, server-configured gears** take it from the server. `VideoSceneAi.aiType`
  and the old-photo level data both end up in `P0.setPollingType(...)`, and those
  numbers are `function_type` from **`GET /subscribe/func_list`** - old photo
  repair is 174 there, color unify 12, video defog 58.

So the catalog is the right place to *look for* candidates, but the number that
actually goes on the wire is whichever the page sets, and the two spaces overlap
without meaning the same thing: `6` is "3D照片 / 免费素材" in the catalog and
"super resolution photo" on the wire. A number that exists in only one of the two
spaces either parks the task or quietly runs something else.

### Getting the catalog

```js
import { VesdkClient } from 'wink-ai';

const client = new VesdkClient();
const list = await client.funcList(); // 25 KB, 193 entries, no account needed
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
what came back. Result sizes are for a 1024×1536 photo or a 720×720, 5 s clip.

| feature | key in `features.js` | `type` | input | extra fields | result |
|---|---|---|---|---|---|
| AI repair (HD) | - (`ai_repair`) | 22 / 23 | video / photo | `quality_ai_params` | see [17](17-hd-video-pipeline.md) |
| 画质修复 高清 | `quality-hd` | **2** | photo | - | JPEG, 2× (1024×1536 → 2048×3072) |
| 分辨率修复 / AI 超清 | `super-res` | **6** | photo | `sr_mode` 1-4 | JPEG 1080×1620 / 1440×2160 / 2160×3240 / **4320×6480** |
| AI UHD / AI超清 (photo) | `ai-uhd` | **55** | photo | `classical=1` | JPEG ~2x (1024×1536 → 2090×3135) |
| AI UHD / AI超清 (video) | `ai-uhd-video` | **54** | video | `classical=1`, video fields | MP4 480×480 → 1440×1440 (~3x); guest clips capped at 2 s |
| 分辨率修复 1080P | `super-res-video` | **5** | video | `sr_mode`, video media fields | MP4 480×480 → 1080×1080 |
| 人像增强 | `portrait-enhance` | **24** | photo | - | JPEG 720×720 → 2880×2880 |
| 色彩增强 (photo) | `color-enhance` | **15** | photo | - | JPEG (mtimageenhancev2_async); type 11 was wrong |

| 夜景提升 中档 | `night-enhance` | **20** | photo | - | JPEG (mtlowlightimage_async) |
| 夜景提升 高档 (video) | `night-enhance-video` | **19** | video | video media fields | MP4 (videodenoise_async low-light) |
| 噪点消除 低档 (photo) | `denoise` | **10** | photo | - | JPEG (mtimagedenoise_async) |
| 噪点消除 (video) | `denoise-video` | **9** | video | video media fields | MP4 (videodenoise_async) |
| AI消除 文字 (auto) | `text-erase` | **99** | photo | - | JPEG; removes text overlay (CC test removed) |
| AI消除 水印 (auto) | `watermark-erase` | **95** | photo | - | PNG; removes watermark overlay (CC test removed) |
| AI消除 水印 (video) | `watermark-erase-video` | **94** | video | video media fields | MP4; type 5 is super-res video |
| 演唱会修复 / Concert | `concert-restore` | **128** | photo | - | JPEG 720×720 → 2048×2048 |
| 游戏修复 / Game | `game-repair` | **91** | photo | - | JPEG 720×720 → 2160×2160 |
| 动漫修复(图片) / Animation | `anime-repair` | **111** | photo | - | PNG 720×720 → 2880×2880 (~24 MB) |
| 商品图修复 / Product | `product-repair` | **72** | photo | - | JPEG 720×720 → 2560×2560 |
| 图表文字修复 / Text | `text-chart-repair` | **73** | photo | - | JPEG 720×720 → 2880×2880 |
| 动漫修复(视频) | `anime-repair-video` | **112** | video | video fields | MP4 480×480 → 2160×2160 |
| 演唱会修复(视频) | `concert-restore-video` | **129** | video | video fields | MP4 480×480 → 1440×1440 |
| 商品视频修复 | `product-repair-video` | **154** | video | video fields | MP4 480×480 → 2160×2160 |
| 面部超清 | `face-hd` | **137** | photo | - | JPEG (720×720 source stays 720×720); type 90 is a video anime route (MP4) |
| 精致五官 / 头包脸 | `head-wrap` | **91** | photo | - | JPEG 2160×3240 |
| 影视级-图片 | `cinematic-photo` | **126** | photo | - | JPEG 1024×1536 |
| 调色 / 去灰 | `de-gray` | **124** | photo | - | JPEG 2090×3135 |
| 高糊修复(图片) / foto blur | `high-blur-restore` | **125** | photo | - | JPEG 720×720 → 2048×2048 (~2.8x) |
| 老照片修复 | `old-photo-restore` | **174** | photo | - | JPEG (same size as source) |
| 视频补帧 | `frame-interpolation` | **4** | video | video media fields | MP4 30fps 45f → 60fps 89f |
| 色彩增强 (video) | `color-enhance-video` | **14** | video | video media fields | MP4 |
| AI扩视频 | `expand-video` | **36** | video | video media fields | MP4 |
| 视频抠像 | `cutout` | **44** | video | video media fields | MP4 |

`sr_mode` is `cloudTask.i` and is also written to `cloudLevel`; it selects the
super-resolution gear, so a photo can be taken straight to 4K-8K from the API even
though the app asks for a VIP subscription before it will request 2K or 4K.

High blur repair (高糊修复(图片) / catalog id 63021) uses the new Quality Enhancer
route: wire type **125** from `QualityRepairLevel` level 9 (`j(false) = 63021`).
The legacy catalog `function_type` 66 answers `视频文件id不能为空`; type 125 works
for photos and upscales 720×720 to 2048×2048.

AI UHD video (Quality Enhancer level 4) is the same mixture route as the photo
one: `type=54`, `classical=1`, video media fields, and no `quality_ai_params` or
`ext_params`. The old `type=22` + key 54 request completes but keeps the input
resolution; the 54 route upscales 480×480 to 1440×1440. The server caps guest
clips at 2 seconds (`当前只能导入不超过2s视频`).

Text and watermark erasing use the AI消除 level table (`AiEliminateLevel`):
watermark = type 95 photo / 94 video, text = 99 photo / 98 video. Type 15 is
**not** text erasing - it is the color-enhance polling key and returns an enhanced
image with the text still there. Photo 95/99 removed the CC overlay in tests;
video 94/98 completed but the synthetic CC overlay remained, so only the photo
features are registered for now. The old 去水印 一键去印 route is type 5 (video).

The Quality Enhancer Scenario buttons map to `QualityRepairLevel` wire types,
which differ from the legacy catalog `function_type` values: high blur 125,
game 91, concert 128 (video 129), animation 111 (video 112), product 72
(video 154), text/chart 73, old photo 174. Game video type 90 parked in tests.
The old types (66/50/73/60/38/37) either failed or ran a different route; use the
new types above.

Results arrive as a URL in `media_info_list[0].media_data`. Most photo features
return a JPEG, but a few (`color-enhance` 11, `face-hd` 90) return a short/one-frame
MP4, so do not trust the extension implied by the feature name - inspect the bytes
or read `media_profiles`. Occasionally `media_data` is a JSON blob with
`width`/`height` instead of a URL, so parse defensively.

## Video features need the video media fields

A video delivery that omits them is accepted and then **parked forever** - the
same silent failure as a wrong `type`. The map is `CloudTask.W()` and it goes into
the extra form fields, not into `media_info`:

| field | source |
|---|---|
| `width`, `height` | stream size |
| `duration` | milliseconds |
| `fps` | `y5e.b(frameRate)` |
| `frames` | duration × fps |
| `size` | file bytes |
| `orientation_tag` | container/EXIF rotation (0 when unrotated) |

`type 44` (cut out) went from "parked, never dispatched" to a finished MP4 purely
by adding these five fields to a request that already had `width`/`height`/`size`.
Photos use the shorter `CloudTask.V()` set: `width`, `height`, `size` (plus
`max_width`/`max_height`), and the photo features above do not even need that.

`render` reads these fields from the local file automatically (`src/media.js`:
JPEG/PNG header for stills, MP4 `moov` boxes for clips). A source URL alone has no
local file, so pass the fields through `params` when rendering a URL.

## Cut out is a video feature

`HumanCutoutCloudTaskTaskHelper.a(VideoClip)` builds
`new CloudTask(CloudType.CUT_OUT_SEGMENT, 1, …, videoClip, …)` and never calls
`setPollingType`, so the wire type is `CUT_OUT_SEGMENT.getId()` = 44 and the input
must be a clip. Sending a photo to 44 is what produced the earlier
`UNSUPORT_FORMAT` park: the gear is 视频抠像, not image matting.

## Not working yet

Every row below is a catalog entry that either needs input this client does not
build, or answered with an error. Kept here so the next pass does not repeat the
same call.

| feature | `type` tried | what the server says | reading |
|---|---|---|---|
| AI扩图 (photo) | 22 | `invalid quality_ai_params` (queue busy) | 22 is also AI_REPAIR video's polling type; neither `quality_ai_params` nor `expand_ratio`/`free_expand_ratio` flipped it to the expand route. Still open |
| AI超清-图片 | 32 | `23205 UNSUPORT_FORMAT` | wants something beyond `sr_mode` + media fields |
| 色调统一 (second gear) | 153 | `23205 UNSUPORT_FORMAT` | the first gear (12) is the one that works |
| 文字消除（自动） | 30 | `mask数据解析失败` | mask fields required (`mask_type` / `mask_info`) |
| AI消除 / 水印 | 56 | completes with an **identical** 1200×1600 JPEG for photo and video | no mask sent, so this is not a real edit; treat as needing mask input |
| 色调统一 (photo) | 211 | `请上传基准图` | needs a reference/base image; old type 12 was not color unify |
| 视频除雾 | 58 | `传参异常style: 不存在` | expects a `style` value that is not in the client |
| 去频闪 | 23 | `invalid quality_ai_params` (queue busy) | accepted type, but the queue reply carried an unrelated check |
| 运动模糊修复 | 122 | `当前使用人数较多` (repeatedly) | type looks valid; could not get past the busy queue |
| 防抖 | 183 | parked (`alg_process_time: 0`) | needs more input |
| 全能修复 / 基础 | 16 | `请上传基准图` | expects a reference/baseline image |
| 全能修复 / PRO | 65, 67 | parked or aborted | needs PRO params/baseline |
| 视频抠像 (other gear) | 62 | `base_model_name不能为空`, then `story_info不能为空` | neither string exists in any dex of this build, so the app never sends them |
| AI上色 | 47 | parked | needs a material/param |
| AI绘画 | 33 | parked | needs a drawing-style material |
| 3D照片 | 6, 25 | 6 renders super resolution instead | extra fields come from a material bundle (below); the delivery number is still unidentified |
| 磨皮-面部 / 磨皮-身体 | 92 / 93 | `mtlab_api_error` / `请上传基准图` | catalog ids 61801/61802 are **local** beauty items (`BeautyPartBuffing`), not render types |

`CloudType`'s own id for old photo repair (45) is *not* a delivery type - 174 is
what the server answers to, and 45 is an image-to-video gear. Likewise catalog
`function_type` 22 is AI扩图 in the list but 22 on the wire is AI repair video.

## Material-driven features

Some features are not parameterised by hand - their extra fields come from a
downloadable **material bundle**:

1. `GET /material/photo_3d_category` → `category_list[].cid`
2. `GET /material/photo_3d_list?cid=…&count=…` → `item_list[]` with `material_id`,
   `zip_url`, `extra_info.ai_type`, `width`/`height`
3. download `zip_url`; it contains a `param.json` whose `parameter` object is the
   extra form-field map, plus a `configuration.plist` describing the effect
4. send those keys as delivery fields (`params: { out_num: 5, out_type: 'out' }`)
   together with `material_id` from the bundle

`j0i.L1()` does exactly this for 3D photo: `cloudTask.H.putAll(paramJson.getParameter())`.
The 3D-photo "扩展(5张推远)" bundle, for instance, carries
`{"parameter":{"out_num":5,"out_type":"out"}}`.

The catalog and the bundles are plain public URLs - no account is involved.

## Fields that are easy to blame wrongly

* `formula_style` / `formula_type` / `formula_effect_type` are built only for
  `AI_MANGA` / `AI_LIVE` / `AI_GENERAL` / `AI_POPULAR`, from server formula data.
  Color unify does **not** use them; sending one earns `传参异常style: 不存在`.
* `userboxes` is only set for `VIDEO_ELIMINATION` level 2 and cloud type `42`
  level 4 - an AI-removal field, not an AI-manga one.
* `quality_ai_params` is built only when `CloudType == AI_REPAIR`; the standalone
  features reject it.

## Parked is not the same as processing

A queued task answers `29901` either because a worker is busy or because it was
never dispatched at all. The query response tells them apart:
`biz_performance_data.pull_timestamp` and `predict_elapsed` stay `0` while the task
is parked, and `duration.alg_process_time` only becomes non-zero once a worker
starts. A run that has been "processing" for minutes with all three still zero
will never finish - fix the request instead of waiting.

## VIP gating happens before delivery

The in-app Super Resolution page offers Original / 1080P / 2K / 4K; picking 2K or
4K on a non-VIP account (the emulator account reports `is_vip: false`,
`client_country_code: US`) opens the subscription paywall and no delivery request
is ever made. The API has no such gate - `type=6` with `sr_mode` 2-4 renders
straight away.

## Notes

* `{ scenario: 'plain', type: <n> }` is the low-level path; `{ feature: <key> }`
  / `{ gear: <name> }` are the named equivalent (`featureList()` lists them),
  and `params` adds extra form fields such as `{ sr_mode: 3 }` or
  `{ material_id: 628059594 }`.
* `media_progress_tips` and the numeric ETA behave as in
  [16 - Watching render progress](16-progress.md): photos get a real
  `predict_elapsed`/`remaining_elapsed`, video paths report zeros.
* Runs use the same `gid` handling as HD: a minted device id, renewed
  automatically by `deliverWithRetry` when the queue answers `1999`.
* `media_info` may stay `{}`. The app additionally sends `width`, `height` and
  `size` (and for video `duration`, `fps`, `frames`, `orientation_tag`) as extra
  form fields from `CloudTask.i0`; the verified features do not require them
  except the video tasks.
