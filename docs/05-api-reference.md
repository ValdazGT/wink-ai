# 05 - API reference

Hosts, endpoints and parameters used by `wink-ai`, with the Retrofit declaration
each one comes from.

## Hosts

| host | service |
|---|---|
| `https://vesdk.meitu.com/` | the vesdk API (delivery, query, materials, HD init) |
| `https://betavesdk.meitu.com/` | beta variant (`HostHelper.b()`, test build only) |
| `https://prevesdk.meitu.com/` | pre-release variant |
| `https://strategy.app.meitudata.com/` | upload policy (`upload/policy`) |
| `https://strategy-secondary.app.meituyun.com/` | upload policy fallback |
| `https://up-qagw.meitudata.com/` | Qiniu upload ingress |
| `https://upload.meitudata.com/` | Aliyun OSS upload ingress |
| `https://oss-vesdk-wink-priv.meitudata.com/` | stored source media |
| `https://oss-vesdk-wink-bj.meituyun.com.cn/` | HD results |

Base URL selection: `qja.w()` / `y4b.b()` pick the vesdk host from a fit-domain
setting (`video_edit_mmkv__fit_domain_name`), defaulting to `https://vesdk.meitu.com/`.

## Common request parameters

Added by the `jwa` OkHttp interceptor (`HeaderInterceptor.kt`) to the query string
(GET) or the form body (POST). All of them are part of the signature.

| key | value / source |
|---|---|
| `client_id` | `f7m.n` or `b73.J3()` = `f4d.a.a()` - the account client id. `wink-ai` sends the H5/MTCP id `1189857476`, which the server accepts |
| `version` | app versionName (`3.22.5`) |
| `vesdk_version` | `7.11.4` (`tyk.j()`) |
| `client_language` | language code |
| `client_os` | `Build.VERSION.RELEASE` |
| `client_model` | `Build.MODEL` |
| `client_network` | network type |
| `client_channel_id` | installed channel |
| `client_operator` | SIM operator |
| `community_version` | `2.0.0` |
| `is_test` | `0`/`1` |
| `gnum` | device token (optional) |
| `gtime` | first-use timestamp |
| `uvstatus`, `client_brand`, `resolution`, `client_is_root`, `client_timezone` | device info |
| `UA` | `mtxx-…-C*KS%…` user-agent string |
| `client_timestamp` | now (ms) |
| `is_gdpr`, `is64Bit`, `is_device_support_64`, `ram`, `android_sdk_int`, `runtimeMaxMemory` | device info |
| `is_privacy`, `app_hot_start_times`, `device_type`, `device_level_new`, `country_code`, `service_cc` | misc |
| `invoke_from` | call-site marker (delivery uses `q89.r`/`1`) |

Headers added but **not** signed: `MT-User-Agent`, `filter_scheme`. Headers that
**are** signed (their value is appended to the signature input): `Access-Token`,
`Gnum-Token`.

## Endpoints

### `GET /meitu_ai/quality_init`

Declared `@jca("/meitu_ai/quality_init")` in `aim.C`. Takes no parameters.

Response (live):

```json
{"response":{
  "common_func_list":[{"id":"63001","name":"高清"},{"id":"63002","name":"超清"},
                       {"id":"63003","name":"人像增强"},{"id":"63009","name":"图片AI超清"}],
  "scene_func_list":[{"id":"63025","name":"演唱会修复(图片)"}, …],
  "portrait_popup":{"title":"Try HD effect for free?","btn":"Try Now","url":"…"}
}}
```

Model: `QualityRepairInitResponse` (feature ids, order, portrait popup).

### `GET /subscribe/func_list`

`aim.y`, `@jca("/subscribe/func_list")`. Returns the feature catalogue; entries
carry `function_type`, `function_code` (e.g. `wink.img_quality_hd`), `module`, `gear`.

### `GET /common/online_switch`

`aim.L`, `@jca("/common/online_switch")`. Returns a map of switches. Relevant keys
observed live: `cloud_service_max_duration_config`,
`exclusive_func_duration_limit`, `cloud_upload_config`, `cloud_meidou_limit_mode`,
`cloud_service_quick_cut_config`. See [10 - Limits](LIMITS.md).

### `POST /meitu_ai/delivery`

The task submission endpoint. Full detail in [06 - Delivery](06-delivery.md).

### `GET /meitu_ai/query`

`zhm.l`, `@jca("/meitu_ai/query")`, parameters `msg_id` (query) and `invoke_from`.

Response carries `error_code`, `error_msg`, `duration`, `parameter`,
`media_info_list[]`, `delay_flag`. Interpretation:

| `error_code` | meaning |
|---|---|
| `0` | done (or in progress, see `media_info_list`) |
| `29901` | task record not visible yet - keep polling |
| `21202` | the worker failed to fetch `source_url` (`error_msg` has the reason) |
| others | task-level failure |

### `POST /meitu_ai/update`

`aim.a`, `@ynh("/meitu_ai/update")`. Reports the local copy/save state of a result
(`created_at`, `is_download`, `is_save`, …). Not needed for producing the HD file.

### `GET /meitu_ai/get_download_url`

`zhm.p0`, `@jca("/meitu_ai/get_download_url")`, parameters `msg_ids`,
`need_watermark`. Resolves `msg_id`s to download URLs.

### `POST /subscribe/func_limit_batch_query`

`aim.F`, `@ynh("/subscribe/func_limit_batch_query")`, form fields `func_types`,
`client_ab_codes`. Returns free-quota information.

Requires a valid device `gid`: without one it replies
`{"meta":{"code":400,"error":"设备gid错误"}}`.

### `POST /subscribe/func_limit` (and friends)

The free-quota consume path: `/subscribe/func_limit`,
`/subscribe/func_limit_batch_consume`, `/subscribe/policy_func_limit_consume`,
`/subscribe/meidou_func_limit_consume`, with matching `*_query` and `*_rollback`
variants and `/subscribe/func_valid_info`. These are the endpoints the app uses to
spend free uses; `wink-ai` does not call them (the delivery path worked without).

### `POST /subscribe/share_callback`

`aim.D`, `@ynh("subscribe/share_callback")`. Used after a share-for-free-use flow.

### Upload endpoints

See [07 - Upload](07-upload.md).

## Retrofit interfaces referenced

| interface | source file | role |
|---|---|---|
| `zhm` | `defpackage/zhm.java` | vesdk API surface used here (delivery, query, materials) |
| `aim` | `defpackage/aim.java` | second vesdk API surface (quality_init, subscriptions, updates) |
| `pim` | `defpackage/pim.java` | builds `zhm` instances |
| `w63` | `defpackage/w63.java` | builds the OkHttp stack + interceptors (`jwa`, `v9k`) |

`w63.c(String)` installs: `szb` (a reporting interceptor), `jwa(f7m)`
(headers/params), `v9k("6363893335161044992", f7m)` (signature), and `k74`
(network error handling). That is the whole reason a request needs a signature.
