# Limits

What the app enforces vs. what the live server actually enforces, and what was
tested here. All live values were read from `GET /common/online_switch`
(`new VesdkClient().onlineSwitch()`) on the same day as the tests below.

## Where limits come from

The app gates every cloud feature on duration, using two `online_switch` blocks:

| switch | class | used for |
|---|---|---|
| `cloud_service_max_duration_config` | `CloudServiceDurationConfig` | generic cloud services |
| `exclusive_func_duration_limit` | `df8` | per-feature caps (AI超清, screen expand, …) |

`df8.a.c(featureId)` / `.d(featureId)` return the free / free-VIP cap for a feature
id (e.g. `63010` = 画质修复-AI超清). Values are **milliseconds**.

## Live values (observed)

### `cloud_service_max_duration_config` - `switch: 0` → not enforced

| key | value |
|---|---|
| generic free | 60000 ms |
| generic VIP | 300000 ms |
| power/Pro repair free | 10000 ms |
| power/Pro repair VIP | 300000 ms |
| ambient light free / max | 5000 ms |
| ai elimination passer-by | 20000 ms |

### `exclusive_func_duration_limit` - `switch: 1` (the app applies these)

| feature | key | free | free-VIP | max |
|---|---|---|---|---|
| AI超清 (`video_quality_repair_ai_uhd`) | `…_ai_uhd_*` | 2000 | 5000 | 300000 |
| cartoon repair | `…_cartoon_*` | 2000 | 5000 | 60000 |
| product repair | `…_product_*` | 2000 | 5000 | 600000 |
| screen expand v1 / v2 / v3 | `screen_expand_video_*` | 2000 / 5000 / 2000 | 2000 / 5000 / 5000 | 2000 / 5000 / 10000 |
| part redraw | `part_redraw_*` | - | - | - |
| body liquify free | `body_liquify_free_max_duration` | 10000 | | |

Note these caps gate **free users inside the app UI**. Nothing in the HTTP API
was observed to reject a request because of duration - see below.

## Tested against the API

| test | result |
|---|---|
| 11.7 s, 720×720, HD level 1 (`type=22`, `quality_ai_params={"1":{}}`) | ✅ 1080×1080, 26.8 MB |
| 65 s, 480×480, HD level 1 | ✅ 480×480, 38.8 MB (`alg_process_time` 3.1 s) |
| 65 s, 480×480, AI repair `type=22` + key 54 | ✅ 480×480, 38.8 MB - completes but does not upscale (legacy path) |
| upload 5.2 MB | ✅ |
| upload 143 MiB (149 515 623 B) | ✅ upload accepted in ~9 s |
| delivery of the 143 MiB file (60 s, 1080×1080) | ✅ result 1080×1080, 138 762 830 B (`alg_process_time` ~10.9 s) |

So, for a guest calling the API directly:

* The real mixture route for AI UHD video (`type=54`, `classical=1`) enforces the
  2 s cap: a 3 s clip returns `当前只能导入不超过2s视频`; a 1.5 s clip with audio
  upscaled 480×480 to 1440×1440 in ~10 s.
* **No duration rejection was observed on the legacy AI-repair path**, even where the app would show a
  2 s cap to a free user. The cap is a client-side/entitlement thing.
* **No file-size rejection was observed.** The upload policy advertises
  `fsizeLimit: 0` (no limit), and a 143 MiB file uploaded fine. There is a
  `cloud_upload_config` block (`switch: 0`, `biz_retry_count: 3`, `retry_duration: 2000`)
  that only controls retries.
* The practical limits are **quota/throttling** (`error 1999`) and **worker
  reachability of `source_url`** (`error 21202`), not duration or size.

## Practical limits you will actually hit

| limit | symptom | mitigation |
|---|---|---|
| per-device throttle | delivery → `1999 当前使用人数较多` | rotate the numeric `gid` (automatic, with backoff) |
| source URL unreachable by the worker | query → `21202` (`HTTP 403` / `Network is unreachable`) | upload through Wink's own `upload/policy` flow |
| free-tier entitlement | depends on account; guest requests are not gated on it here | - |
| processing wall time | 11.7 s clip ≈ 3 min; 65 s ≈ a few min | poll with a generous `timeout_ms` |

## Notes

* All numbers above are live, not from the binary. They can change at any time;
  re-read them with `new VesdkClient().onlineSwitch()`.
* The app's own defaults (used when a switch is absent) are
  `DEFAULT_FREE_MAX_DURATION = 60000`, `DEFAULT_VIP_MAX_DURATION = 300000`,
  `AMBIENT_LIGHT_* = 5000`.
