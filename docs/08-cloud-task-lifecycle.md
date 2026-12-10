# 08 — Cloud task lifecycle

How a user tapping "HD" in Wink turns into the requests this repository
reproduces. Class and file names are the originals recovered from the decompiled
dex (`jadx` keeps them in `compiled from:` comments).

## 1. UI: the 画质修复 menu

`com/meitu/videoedit/edit/menu/main/quality_repair/MenuQualityRepairFragment.java`
shows the level list and stores the user's pick.

The levels are modelled by `com.meitu.videoedit.cloud.level.*`:

| level class | level id | free cap lookup |
|---|---|---|
| `i.C0320i` | 1 (HD / 高清) | `63001` |
| `i.m` | 2 (超清 / super-HD) | `63002` |
| `i.j`, `i.k` | 3 (人像增强 / portrait) | `63003`, `63029` |
| `i.b` | 4 (AI超清) | `63010` |
| `i.d` | 8/11 | `63016`, `63017` |
| `i.a` | 2999 (Pro) | `65502` |

`i.b()` (`CloudServiceDurationConfig`) and `df8.a.c(featureId)` read the
duration caps described in [10 — Limits](LIMITS.md).

## 2. Operations: `fb1` (AiRepairHelper.kt)

`defpackage/fb1.java` owns two pieces of state that flow into the request:

* `fb1.a` — `ArrayList<AiRepairOperationBean>`, one entry per operation
  (quality, super, denoise, color, night, frames, shake), each holding a
  `LevelEnum` (`currLevel`).
* `fb1.n()` — converts the enabled beans into `Operation{type, level}`.
* `fb1.l(cloudTask)` — builds `Map<pollingType, AiRepairParam>` and calls
  `cloudTask.P0.setOperationList(...)` and `cloudTask.n1.putAll(...)`.

`LevelEnum` (`com/meitu/videoedit/edit/shortcut/cloud/airepair/bean/LevelEnum.java`)
carries `levelIndex` and `cloudPollingType`. The relationship between the two is
what `quality_ai_params` keys come from:

```
QUALITY_REPAIR_VIDEO_LEVEL_1  levelIndex 1  cloudPollingType 1
QUALITY_REPAIR_VIDEO_LEVEL_2  levelIndex 2  cloudPollingType 11
QUALITY_REPAIR_VIDEO_LEVEL_3  levelIndex 3  cloudPollingType 13
QUALITY_REPAIR_VIDEO_LEVEL_4  levelIndex 4  cloudPollingType 54
DENOISE_VIDEO_LEVEL_1         levelIndex 1  cloudPollingType 9
SUPER_VIDEO_LEVEL_1_1080P     levelIndex 1  cloudPollingType 5
…
```

## 3. Task: `CloudTask`

`com/meitu/videoedit/edit/video/cloud/CloudTask.java` holds the task: source
file, `VesdkCloudTaskClientData` (`P0`/`R0`) with the serialised extras, the
uploaded URL (`e0`), `n1` (the AI repair map), and the local extra params `H`.

`CloudTask.E()` resolves the effective `CloudType`, and it is the value that
decides whether `quality_ai_params` is included.

## 4. Handler: `RealCloudHandler`

`com/meitu/videoedit/edit/video/cloud/RealCloudHandler.java`.

* `delivery(yv4, continuation)` — the big coroutine that assembles the request.
  It gathers one string per field (`buildXxxForDelivery` helpers), calls
  `GsonHolder.c(cloudTask.R0)` for `ext_params`, and finally

  ```java
  zhmVar.n(i9 /* type */, … 43 args …, map /* field map */, …);
  ```

* `onUploadSuccess` / upload listener classes start the upload, then call
  `delivery()` with the returned URL.
* `deliverySuccess` handles the response and schedules polling.
* `query`/poll: `v7i.java:309` calls `pim.d(null).l(msgId, invoke_from)`.

## 5. Transport: `pim` → `zhm`

`defpackage/pim.java` builds `zhm` from `w63.b()`, and `defpackage/w63.java`
installs the OkHttp stack:

```java
aVar.c.add(szb);                              // reporting
aVar.c.add(new jwa(f7m));                     // headers + common params
aVar.c.add(new v9k("6363893335161044992", f7m)); // signature
aVar.d.add(new k74());                        // network error mapping
```

`jwa` adds the common params and the auth headers; `v9k` signs the request. The
`f7m` instance carries the per-call context (client id, version, channel, …).

## 6. Signing: `SigEntity` → `ElfReader` → `libnativeff.so`

`v9k.intercept` collects the value strings and calls
`SigEntity.generatorSig(path, values, key)`, which calls
`ElfReader.nativeReadElfV1(...)`. See
[03 — Request signing](03-request-signing.md).

## 7. Polling

`RealCloudHandler` polls `GET /meitu_ai/query` until the response carries a
non-empty `media_info_list`. `error_code 29901` means "record not visible yet"
and is normal during the first polls.

## 8. Result

`response.media_info_list[0].media_data` is the enhanced file URL, with
`media_profiles` describing width/height/fps/size. `media_data_insarr` carries
inline data when the response inlines the media instead of a URL.

## Where `wink-hd` sits

```
fb1.buildOperations/buildDelivery   ->  src/delivery.js
RealCloudHandler.delivery + poll    ->  src/hd.js
jwa + v9k                           ->  src/api.js + src/sig.js
upload/policy + Qiniu               ->  src/upload.js
CloudTask.E()/type selection        ->  src/delivery.js (`scenario`, `video`)
```

The UI, the level model and the quota bookkeeping are not reproduced: `wink-hd`
sends the operation list and level directly.
