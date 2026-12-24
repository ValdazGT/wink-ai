# 06 - Delivery: `POST /meitu_ai/delivery`

The task submission endpoint. Everything here mirrors
`RealCloudHandler.delivery()` → `zhm.n(...)` (declared at `defpackage/zhm.java:278`)
with the request body assembled by `fb1` (AiRepairHelper.kt).

## Request shape

```
POST https://vesdk.meitu.com/meitu_ai/delivery
Content-Type: application/x-www-form-urlencoded

<43 named fields, only the non-null ones> + <FieldMap> + client params
+ sig + sigTime + sigVersion
```

The `FieldMap` is the task's extra params (`task.i0` merged with `task.H`), plus
`size`. Everything sent - including the signed client params - goes into the
signature input, so the signature covers the whole body.

## Fields

In declaration order. "app source" is the Kotlin/Java producer.

| # | field | app source | notes |
|---|---|---|---|
| 1 | `type` | `gd5.m(task)` | **polling type, not CloudType id** - see below |
| 2 | `return_ext` | `buildReturnExtForDelivery` | `1` marks "return the media, not just metadata" |
| 3 | `media_info` | `VideoEditCache.mediaInfo` | JSON descriptor of the source; `{}` is accepted |
| 4 | `source_url` | `task.e0` | the uploaded media URL |
| 5 | `j420_trans` | `buildEncodeJ420EnableForDelivery` | 4:2:0 transcode flag |
| 6 | `sr_mode` | `buildSrModeForDelivery` | only `VIDEO_SUPER` / `VIDEO_SUPER_PIC` |
| 7 | `denoise_level` | `buildDenoiseLevelForDelivery` | only denoise / night-view types |
| 8 | *(field map)* | `task.i0` + `task.H` + `size` | arbitrary extra params |
| 9 | `ext_params` | `Gson(VesdkCloudTaskClientData)` | carries `operationList` |
| 10 | `cover_info` | `buildCoverInfoForDelivery` | |
| 11 | `open_degree` | `buildOpenDegreeForDelivery` | only `VIDEO_REPAIR` (top level) |
| 12 | `effect_type` | `buildEffectTypeForDelivery` | |
| 13 | `cover_pic` | `buildCoverPicForDelivery` | |
| 14 | `userboxes` | `buildUserBoxesForDelivery` | |
| 15 | `is_mirror` | `task.l0` | |
| 16 | `quality_ai_params` | `Gson(task.n1)` | **only when `task.E() == CloudType.AI_REPAIR`** |
| 17 | `force` | `buildForceForDelivery` | re-run even if a result exists |
| 18 | `formula_type` | `buildFormulaTypeForDelivery` | cartoon formulas |
| 19 | `formula_effect_type` | `buildFormulaEffectTypeForDelivery` | |
| 20 | `formula_style` | `buildFormulaStyleForDelivery` | |
| 21 | `right_code` | `buildRightCodeForDelivery` | |
| 22 | `expand_ratio` | `buildExpandRationForDelivery` | |
| 23 | `free_expand_ratio` | `buildFreeExpandRatioForDelivery` | |
| 24 | `vip_material` | `buildVipMaterialForDelivery` | |
| 25 | `mask_type` | `buildMaskTypeForDelivery` | |
| 26 | `mask_info` | `buildMaskInfoForDelivery` | |
| 27 | `int_index` | `buildIntIndexForDelivery` | |
| 28 | `clip_index` | `buildClipIndexForDelivery` | |
| 29 | `smile_mode` | `buildSmileModeForDelivery` | |
| 30 | `preview` | `buildPreviewForDelivery` | |
| 31 | `invoke_from` | `q89.r(task.P0)` | call-site marker |
| 32 | `x-mtcc-client` | - | **header**, not a field |
| 33 | `retouch_ai_params` | `buildRetouchAiParamsForDelivery` | |
| 34 | `extra_media_list` | `buildExtraMediaListForDelivery` | |
| 35 | `media_info_list` | `buildMediaInfoListForDelivery` | |
| 36 | `cut_range` | `VesdkCloudTaskClientData.cutRange` | |
| 37 | `related_msg_id` | `buildRelatedMsgIdForDelivery` | |
| 38 | `random_generation` | `task.M` | |
| 39 | `workflow_params` | `buildWorkflowParamsJsonForDelivery` | |
| 40 | `func_limit_flag` | `ht3.l(...)` | free-quota marker |
| 41 | `policy_type` | `VesdkCloudTaskClientData.policyFreeType` | |
| 42 | `material_id` | `VesdkCloudTaskClientData.material_id` | |
| 43 | `source_msg_id` | | |
| 44 | `client_ab_codes` | | |

`wink-ai` only sends the fields that matter for a plain repair job: `type`,
`source_url`, `media_info`, `j420_trans`, `quality_ai_params`, `ext_params`, plus
the optional `open_degree` / `return_ext` / `sr_mode` / `denoise_level`.

## The `type` field

`type` is the **polling type** returned by `gd5.m(task)` = `P0.getPollingType()`,
not the `CloudType` id. Where that value comes from depends on the feature:

* the repair family derives it from hard-coded levels (22 video / 23 photo / 124
  / 212);
* legacy gears set it to `CloudType.getId()` - super resolution `5`/`6`, denoise
  `7`/`8`;
* newer, server-configured gears copy the server's `ai_type`, which is the
  `function_type` printed by **`GET /subscribe/func_list`** (old photo repair 174,
  color unify 12, video defog 58). That call needs no account and is the best
  place to look for a candidate number.

The two spaces overlap, so a number can exist in both and mean different things;
[18 - Standalone cloud features](18-free-features.md) lists the numbers that were
verified to actually render.

`VideoEditCache.getCloudType()` maps a polling type back to `CloudType` for the
repair family:

| polling type | CloudType | id |
|---|---|---|
| `1, 2, 11, 12, 13, 24, 54, 55, 72, 73, 90, 91, 111, 112, 128, 129, 154, 163` | `VIDEO_REPAIR` | 1 |
| `22` | `AI_REPAIR` (video) | 14 |
| `23` | `AI_REPAIR` (photo) | 14 |
| `123, 124, 246` | `AI_REPAIR_PRO` | 46 |
| `212` | `AI_REPAIR_PRO` video, `ai_repair_algorithm_version == 1` | 46 |
| `115` | (from 71 / 104) | - |

The switch that produced that table only runs for tasks whose `cloudType` is 0,
i.e. it is a repair-family fallback; the same small numbers are also used by
standalone features (`12` 色调统一, `14` 夜景提升中档, `23` 去频闪, `124` 调色/去灰),
and the server - not this table - decides what a number means.

Other mappings seen in the switch: `5 → 5 VIDEO_SUPER`, `6 → 6`, `9 → 7
VIDEO_DENOISE`, `14 → 9 COLOR_ENHANCE`, `19 → 20 NIGHT_VIEW`,
`20 → 19 NIGHT_VIEW`, `22 → 14`, `23 → 14`.

### Three numberings, and the wire takes one of them

Three different numbers are attached to the same feature and they are easy to
trade for each other:

* `CloudType`'s **ordinal** - `new CloudType(name, ordinal, id, protocol)`'s second
  argument. `AI_REPAIR` is ordinal 15, `DEFOGGING` 47, `CUT_OUT_SEGMENT` 49,
  `VIDEO_3D_PHOTO` 6.
* `CloudType`'s **id** - the third argument. `AI_REPAIR` is 14, `DEFOGGING` 43,
  `CUT_OUT_SEGMENT` 44, `VIDEO_3D_PHOTO` 4.
* The catalog's **`function_type`** - from `GET /subscribe/func_list`. This is
  neither of the above and is the wire type only for the newer gears that take
  their polling type from server data (old photo repair 174, color unify 12); the
  legacy gears ignore it (super resolution is `CloudType` id 6, although the
  catalog prints 6 for 3D照片).

For the repair family the polling type is a fourth thing again: `AI_REPAIR` is one
`CloudType` covering both media kinds and its page sets the polling type to `22`
(video) or `23` (photo) explicitly, which is why `14` never appears on the wire.

## `quality_ai_params`

`buildQualityAiParamsForDelivery`:

```java
if (cloudTask.E() != CloudType.AI_REPAIR) return null; // engine gate
return new Gson().toJson(cloudTask.n1); // Map<Integer, AiRepairParam>
```

* Sent **only** for the AI-repair engine. For `AI_REPAIR_PRO` it is `null`
  (PRO carries its parameters inside `ext_params`).
* `task.n1` is `Map<cloudPollingType, AiRepairParam>` filled by `fb1.l()`.
* `AiRepairParam` has four fields: `denoise_level`, `open_degree`, `return_ext`,
  `sr_mode`. Fields left null are omitted by Gson, so a level with no settings
  serialises as `{}`.

Live confirmation:

| body | server |
|---|---|
| `type=22` without `quality_ai_params` | `invalid quality_ai_params` |
| `type=22` with `{}` | `invalid quality_ai_params` |
| `type=22` with `{"1":{}}` | accepted |
| `type=124 / 212 / 46 / 1 / 14` | never complains |

## Operations

`fb1` builds two things from the enabled operations:

* `Operation[]` → `ext_params.operationList`, each `{ type, level }`
* `Map<pollingType, AiRepairParam>` → `quality_ai_params`

### Operation → field

| kind | `operationList.type` | `quality_ai_params` |
|---|---|---|
| `quality` 画质修复 | 1 | key `1` / `11` / `13` / `54` (video) or `2` / `12` / `24` (photo) |
| `super` 超清 | 2 | key `5` (video) / `6` (photo) → `sr_mode` |
| `denoise` 降噪 | 3 | key `9` (video) / `10` (photo) → `denoise_level` |
| `color` 色彩增强 | 4 | key `14` (video) / `15` (photo) → no field |
| `night` 夜景增强 | 5 | key `19` (video) / `20` (photo) → `denoise_level` |
| `frames` 补帧 | 6 | key `4` → no field |
| `shake` 防抖 | 7 | no key at all |

### Level → `AiRepairParam` (from `fb1.l()`)

| level | sets |
|---|---|
| quality video 3 (人像增强) | `open_degree = task.v1` |
| quality video 1, 2 | nothing → `{}` |
| quality video 4 (AI超清) | nothing → `{}` (its behaviour comes from the polling type) |
| quality photo 1..3 | `return_ext = 1` |
| super 1080p / 2K / 4K | `sr_mode = 1 / 2 / 3` |
| denoise 1 / 2 / 3 | `denoise_level = low / median / high` |
| night 1 / 2 | `denoise_level = low / median` |
| color, frames | nothing |
| shake | operation only, never appears in the map |

`wink-ai` implements exactly this in `src/delivery.js`.

## Which `type` for which feature

| feature | scenario | `type` | `quality_ai_params` |
|---|---|---|---|
| AI repair (video) | `ai_repair` | 22 | yes |
| AI repair (photo) | `ai_repair` + `video: false` | 23 (55 for AI UHD) | yes |
| AI repair Pro | `pro` | 124 (or 212) | no, use `ext_params` |
| classic 画质修复 | `quality_hd` | 1 | no, use top-level `open_degree` |

## Guest use

A numeric `gid` is the only identity needed. `client_id` selects the application
record; `wink-ai` sends the H5/MTCP id `1189857476` because the server accepts it
for these routes. See [09 - Identity and guest access](09-identity-and-guest.md).

## Code map

| element | where |
|---|---|
| request body builder | `src/delivery.js` |
| orchestration incl. poll | `src/hd.js` |
| transport | `src/api.js` |
| full field list | this document |
