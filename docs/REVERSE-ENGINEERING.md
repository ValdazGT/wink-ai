# Reverse-engineering notes

Everything here was derived from the shipped artifact
`Wink_v3.22.5(32205).apks` (`com.meitu.wink`, versionName 3.22.5, versionCode 32205)
and verified against the live services.

| artifact | notes |
|---|---|
| `base.apk` | Java/Kotlin code, 20 dex files, resources |
| `split_config.arm64_v8a.apk` | native libraries |
| `lib/arm64-v8a/libnativeff.so` | the request signer (sha256 `641a1ef30e6090f7f1b23bff13c445564216cc078f793870f4dc4459f317a179`) |

The app ships **arm64-v8a only**, so it cannot run on the x86_64 Android emulator
(no NDK translation in the AOSP x86_64 images), and the arm64 image is refused by the
emulator on an x86_64 host. All findings below come from static analysis plus live
HTTP experiments, not from running the app.

---

## 1. Request signing (`libnativeff.so`)

### Java side

```java
// com/meitu/library/elf/ElfReader.java
public static String[] a(String path, byte[][] values, String clientId);   // nativeReadElfV1
public static String[] b(String path, byte[][] values, String clientId, Context ctx); // nativeReadElf

// com/meitu/secret/SigEntity.java
generatorSig(path, values, clientId) -> {sig, sigVersion, sigTime}
```

`JNI_OnLoad@0x1d3ac` registers exactly two natives for `com/meitu/library/elf/ElfReader`:

| name | signature | body |
|---|---|---|
| `nativeReadElf` | `(Ljava/lang/String;[[BLjava/lang/String;Ljava/lang/Object;)[Ljava/lang/String;` | `0x1b9b0` |
| `nativeReadElfV1` | `(Ljava/lang/String;[[BLjava/lang/String;)[Ljava/lang/String;` | `0x1bc64` |

`path` is normalised before the call: `/v1/foo` → `foo`, `/foo` → `foo`.
`values` are all query values in order, plus the `Access-Token` header value, plus
POST form values (see `v9k`/`u9k`, the OkHttp interceptors).

### Native side (`FUN_0010ceb0 @0xceb0`)

```
version = "1.2"                       # rodata 0x36b4, compared with param_4
if (param_4 != "1.2") param_4 = ""    # version 1.3 branch appends another tag

payload = path
        + join(std::sort(values))     # vector<std::string>, bytewise
        + secret(clientId)
        + "%lu" of (tv_sec*1000 + tv_usec/1000)
sig     = md5_hex_with_nibbles_swapped(payload)
```

Details:

* the secret table is built by `FUN_00109fd0 @0x9fd0` into `.bss 0x2bf10`
  (108 entries of two `std::string`, 48 bytes each). `FUN_0010cc2c @0xcc2c` walks the
  table and compares with `std::string::compare`; a miss yields the empty string.
* `FUN_0011382c` is a 16-iteration MD5 → `"%x"` hex emitter. The caller then swaps
  adjacent characters for indexes 0..31 (`FUN_0010ceb0`, loop at `0xd1c8`), i.e. the
  two hex digits of every byte are reversed.
* `FUN_0011b7d8` builds the `String[]` with `[sig, sigVersion, sigTime]`.
* the `rand()%10` decision forest in `nativeReadElf`/`FUN_0011bc64` is anti-tamper
  noise (it wraps `FUN_0011afb8`/`FUN_00119478`); it does not change the payload.

The full `clientId → secret` table lives in `src/secrets.js`.

### Server behaviour

| request | result |
|---|---|
| `client_id=1189857476`, sig with `6363893335161044992` | **200 / `code:0`** |
| `client_id=1189857476`, sig with `6363893335676944384` | 400 `10021 sig校验失败` |
| only `client_id=6363893335161044992` | 400 `1000 未授权的应用app_id` |
| correct but values unsorted | 400 `sig校验失败` |
| correct but plain MD5 hex | 400 `sig校验失败` |
| correct but empty secret | 400 `sig校验失败` |
| no signature | 400 `sig校验失败` |

So the body's `client_id` selects the application record (the H5/web id
`1189857476` is the one authorised for these routes), while the signature is validated
against the secret of the **app clientId** the interceptor signed with.

---

## 2. `POST /meitu_ai/delivery`

Retrofit declaration: `defpackage/zhm.java:278` — `@POST @FormUrlEncoded`, 44 `@Field`s
plus a `@FieldMap`, plus header `x-mtcc-client`. Called from
`RealCloudHandler.delivery()` (`CloudTask` → `zhm.n(...)`).

Notable fields:

| field | producer |
|---|---|
| `type` | `gd5.m(task)` = `P0.getPollingType()`, with `71/104 → 115` and PRO video + `ai_repair_algorithm_version==1 → 212` |
| `quality_ai_params` | `Gson(task.n1)`, **only when `task.E() == CloudType.AI_REPAIR`** |
| `ext_params` | `Gson(VesdkCloudTaskClientData)` — carries `operationList` |
| `source_url` | `task.e0`, an uploaded media URL |
| `media_info` | `VideoEditCache.mediaInfo` |
| `open_degree` | only for `CloudType.VIDEO_REPAIR` (`task.v1`) |

Polling type → CloudType id (`VideoEditCache.getCloudType()`):

```
1,2,11,12,13,24,54,55,72,73,90,91,111,112,128,129,154,163 -> 1  VIDEO_REPAIR
22 -> 14 AI_REPAIR (video)      23 -> 14 AI_REPAIR (photo)
123,124,246 -> 46 AI_REPAIR_PRO 212 -> PRO video, algorithm version 1
5 -> 5 VIDEO_SUPER   6 -> 6   9 -> 7 VIDEO_DENOISE   14 -> 9 COLOR_ENHANCE
19 -> 20 NIGHT_VIEW  20 -> 19
```

`quality_ai_params` keys are `LevelEnum.cloudPollingType`
(`LevelEnum.java`, constants collapsed by R8):

| level | polling key | `AiRepairParam` |
|---|---|---|
| quality video 1 / 2 / 3 / 4 | 1 / 11 / 13 / 54 | level 3 → `open_degree`; 1,2 → `{}` |
| quality photo 1 / 2 / 3 | 2 / 12 / 24 | `return_ext = 1` |
| super 1080p / 2k / 4k | 5 / 6 (video / photo) | `sr_mode = 1 / 2 / 3` |
| denoise 1 / 2 / 3 | 9 (video) / 10 (photo) | `denoise_level = low / median / high` |
| night 1 / 2 | 19 (video) / 20 (photo) | `denoise_level = low / median` |
| frames | 4 | — |
| reduce shake | (none) | operation only, no params |

Live checks:

* `type=22` without `quality_ai_params` → `invalid quality_ai_params`
* `type=22` with `{}` → `invalid quality_ai_params`
* `type=22` with `{"1":{}}` → accepted
* `type=124 / 212 / 46 / 1 / 14` → never complains about `quality_ai_params`

### The `gid` parameter

Cloud tasks are gated on a device id:

| request | result |
|---|---|
| no `gid` | `1999 当前使用人数较多…` |
| `gid=60830b3c9d9e1234` (hex-looking) | `400 gid invalid` |
| `gid=23289b19-8617-…` (uuid) | `400 gid invalid` |
| `gid=1234567890` | **200 / `code:0`** |
| same gid used repeatedly | `1999` (per-device throttling) |

So any **numeric** string works and no analytics token is needed. The app obtains a real
`gid` from Meitu's analytics SDK ("Teemo"/UGTR); `src/gid.js` reproduces that protocol
(`POST {gondar,rabbit}.meitustat.com/token/refresh`, AES-CBC body inside an
RSA-encrypted frame plus MD5withRSA), but the guest payload is rejected by the server
(`0000 0008 0002 00c8`) and it is not required.

---

## 3. Media upload

`source_url` must be reachable **by Meitu's worker**, not by us:

| host | worker result |
|---|---|
| `download.samplelib.com` | fetched |
| `upload.lntrl.dev` | `21202 HTTP Error 403: Forbidden` |
| `pomf2.lain.la` | `21202 <urlopen error [Errno 101] Network is unreachable>` |

The app uploads through its Puff SDK, and that path is reproducible:

```java
// defpackage/hcd.java
SigEntity.generatorSig("upload/policy", values, "6184556760494309377");
// GET {strategy}upload/policy?app=vesdk&type=vesdk-wink-video&count=1&version=1.2.0.9
//     &app_version=3.22.5&support_s3_upload=true&suffix=mp4&platform=android&sig=..&sigTime=..&sigVersion=..
```

* hosts (`hcd.java:34`): `https://strategy.app.meitudata.com/`,
  `https://strategy-secondary.app.meituyun.com/`
* module `app=vesdk` comes from `w83.f()` ("BaselineUpload")
* `type` comes from `q5m.a.c()` / `q5m.a.b()`: `vesdk-wink-video`, `vesdk-wink-photo`
  (and the non-Wink variants `vesdk-video`, `vesdk-photo`)

The response is an array of providers, e.g.

```json
[{"order":["oss","qiniu"],
  "oss":   {"credentials":{...STS...},"bucket":"mt-oss-vesdk-wink-priv-release",
            "url":"https://upload.meitudata.com","region":"oss-cn-beijing","key":"mtlab_video/…"},
  "qiniu": {"token":"…","key":"mtlab_video/….mp4","url":"https://up-qagw.meitudata.com"}}]
```

A Qiniu form upload (`token`, `key`, `file`) to `up-qagw.meitudata.com` triggers the
callback and returns the final URL:

```
https://oss-vesdk-wink-priv.meitudata.com/mtlab_video/<key>.mp4?k=…&t=…
```

which the delivery worker can fetch. An Aliyun OSS SigV4 `PUT` path is also implemented
as a fallback (`src/upload.js`).

---

## 4. Other endpoints used

| endpoint | notes |
|---|---|
| `GET /meitu_ai/quality_init` | HD feature list: `63001 高清`, `63002 超清`, `63003 人像增强`, `63009 图片AI超清`, plus scene features |
| `GET /subscribe/func_list` | feature codes, e.g. `wink.img_quality_hd` |
| `GET /common/online_switch` | switches |
| `GET /meitu_ai/query?msg_id=` | `error_code 29901` = not ready yet; `0` + `media_info_list` = done |
| `POST /subscribe/func_limit_batch_query` | requires a valid `gid` (`设备gid错误`) |

---

## 5. Tooling used

* `jadx` (all dex files) for the Java layer
* `aarch64-linux-gnu-objdump` + Ghidra 12.2 headless (`support/analyzeHeadless`,
  JDK 25) for `libnativeff.so`; a small `DumpDecomp.java` script dumps function
  pseudocode
* `r2` for xrefs while locating the secret table
* Python (`tools/vesdk_sig.py`) and Node (`src/`) implementations cross-check each
  other: 50 random inputs, 0 mismatches.
