# 14 — Glossary

Obfuscated names recovered from the decompiled dex, with what they actually are.
Useful when grepping the sources in this repository or in a fresh decompile.

## Packages

| obfuscated | meaning |
|---|---|
| `defpackage` | the app's own code after R8 (most classes land here) |
| `com.meitu.videoedit.*` | the video editor framework (kept names) |
| `com.meitu.library.analytics.*` | Teemo analytics SDK |
| `com.meitu.puff.*` | the Puff uploader SDK |
| `com.meitu.secret.*` | secret/signature wrappers (`SigEntity`, `MtSecret`) |
| `com.teemo.*` | analytics bootstrap (`TeemoConfigFactory`) |

## Signing

| symbol | what it is |
|---|---|
| `ElfReader` | JNI wrapper for the native signer (`nativeReadElf`, `nativeReadElfV1`) |
| `SigEntity` | holds `{sig, sigVersion, sigTime}`; `generatorSig(...)` |
| `v9k` | OkHttp interceptor that adds `sig`/`sigTime`/`sigVersion` |
| `u9k` | push variant that adds `sig`/`sig_time`/`sig_version` |
| `kpo` | constant holder whose `c()` loads `libnativeff.so` |
| `tw2.a(int[])` | decodes the library name from an int array |

## Native functions (`libnativeff.so`, file offsets)

| address | role |
|---|---|
| `0x1d3ac` | `JNI_OnLoad`, registers the two natives |
| `0x2bea8` | `JNINativeMethod[2]` in `.data` |
| `0x1b9b0` | `nativeReadElfV1` |
| `0x1bc64` | `nativeReadElf` (same algorithm + anti-tamper branches) |
| `0xceb0` | core: assembles the payload, hashes, swaps nibbles |
| `0xcc2c` | secret table lookup |
| `0x9fd0` | builds the 108-entry secret table into `.bss 0x2bf10` |
| `0x11ea0` / `0x11f00` / `0x113638` | MD5 init / update / final |
| `0x11382c` | MD5 → hex via `"%x"` |
| `0x10d3dc` | short-key / version special case |
| `0x11b580` | `byte[][]` → `vector<string>` |
| `0x11b28c` | `jstring` → `std::string` (via `getBytes("utf-8")`) |
| `0x11b7d8` | builds the returned `String[]` |
| `0x1ae48`, `0x1afb8`, `0x19478` | integrity checks invoked from the opaque branches |

## Cloud task model

| symbol | what it is |
|---|---|
| `CloudType` | enum of engines, each with an `id` and a scheme string |
| `CloudTask` | one cloud job (source, extras, url, AI-repair map) |
| `VesdkCloudTaskClientData` | the task's JSON extras; carries `operationList` |
| `Operation` | `{ type, level }` in `operationList` |
| `AiRepairParam` | `{ denoise_level, open_degree, return_ext, sr_mode }` |
| `LevelEnum` | UI level: `levelIndex` + `cloudPollingType` |
| `AiRepairOperationBean` | one operation with its supported levels |
| `fb1` | `AiRepairHelper.kt`: builds operations and the AI-repair map |
| `RealCloudHandler` | assembles and sends the delivery request, then polls |
| `zhm` | Retrofit interface with `/meitu_ai/delivery` and `/meitu_ai/query` |
| `aim` | second vesdk Retrofit interface (`quality_init`, subscriptions) |
| `pim` | builds `zhm` instances |
| `w63` | builds the OkHttp stack and interceptors |
| `jwa` | HeaderInterceptor: common params and auth headers |
| `ndj` | the `{meta, response}` envelope type |
| `q89` | helpers for task parameters (`u`, `r`, level/type) |
| `gd5` | `CloudTaskEx.kt`: `m(task)` returns the delivery `type` |

## Upload

| symbol | what it is |
|---|---|
| `hcd` | Puff strategy client: signs `upload/policy` |
| `q5m` | `UploadManager.kt`: file-type tags (`vesdk-wink-video`) |
| `w83` | `BaselineUpload.kt`: module name `vesdk` |
| `PuffFileType` | `{ tag, suffix }` pair |
| `MPuffBean` | upload job description |
| `xmb` | `IUploadTask` interface |

## Analytics

| symbol | what it is |
|---|---|
| `i2p` | `UpdateGidTokenHandler`: refreshes the device token |
| `s0p` | builds/parses the token request |
| `tro` | base framing for the analytics transport |
| `zzo` | `GidToken { state, ex, tk, cs, dm }` |
| `duo` | the persistent device record |
| `nal` | `b()` = gid, `e()` = gnum token |
| `xzl` | `UData`: the analytics host set |
| `c56` | holder for the active `UData` |
| `qal` | the analytics context; `getAppKey()`, `d()`, `e()` |
| `oal` | analytics context interface |
| `gzg` | HTTP response carrier |

## Response codes

| code | surface | meaning |
|---|---|---|
| `0` | both | success |
| `1000` | delivery | unauthorised application (`未授权的应用app_id`) |
| `1001` | delivery/query | signature rejected (`sig校验失败`) |
| `1999` | delivery | throttled (`当前使用人数较多`) or generic gate |
| `29901` | query | task record not visible yet |
| `21202` | query | worker could not fetch `source_url` |
| `400` | delivery | parameter problem (`gid invalid`, `gnum invalid`, …) |
