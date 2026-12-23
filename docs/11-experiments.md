# 11 - Experiments

Chronological log of the live requests that established the behaviour documented
elsewhere. Every entry is a real request to the production service; timestamps
are omitted because the service rotates pods and result ids.

## A. Signer validation

Goal: prove the reconstructed algorithm matches the server.

### A1 - GET `/builtin_material/localize`

```
client_id = 1189857476
sig signed with 6363893335161044992
```

| variant | result |
|---|---|
| correct signature | `200`, `code 0`, `item_list: []` |
| values left unsorted | `400`, `sig校验失败` |
| plain MD5 hex (no nibble swap) | `400`, `sig校验失败` |
| uppercase hex | `400`, `sig校验失败` |
| empty secret | `400`, `sig校验失败` |
| signed with `6363893335676944384` | `400`, `sig校验失败` |
| no signature at all | `400`, `sig校验失败` |
| `client_id = 6363893335161044992` only | `400`, `1000 未授权的应用app_id` |

Conclusion: the payload layout, the MD5, the nibble swap and the secret lookup are
all correct; the body `client_id` and the signing clientId are independent.

## B. Delivery validation

Goal: find the minimum body the server accepts.

### B1 - field shape

```
type=22, source_url=<url>, various quality_ai_params
```

| `quality_ai_params` | server |
|---|---|
| absent | `invalid quality_ai_params` |
| `{}` | `invalid quality_ai_params` |
| `{"1":{}}` | accepted |
| `{"11":{}}` | accepted |
| `{"13":{"open_degree":50}}` | accepted |
| `{"1":{"return_ext":1}}` | accepted |

`type=124`, `212`, `46`, `1`, `14` never complain about `quality_ai_params`.

### B2 - the `gid` gate

```
type=22, source_url=<url>, quality_ai_params={"1":{}}
```

| `gid` | server |
|---|---|
| absent | `1999 当前使用人数较多…` |
| `60830b3c9d9e1234` | `400 gid invalid` |
| `60830b3c9d9e123456830b3c9d9e1234` | `400 gid invalid` |
| uuid | `400 gid invalid` |
| `1234567890` | `200`, `code 0`, `msg_id` returned |
| `00000000000000000000000000000000` | passes the gid check (then `1999`) |
| fake `gnum` header | `400 gnum invalid` |

Conclusion: the gate only compares the format (digits), not a database record.

### B3 - throttling

Repeating deliveries with the same `gid` eventually returns `1999`; rotating to a
new random numeric id succeeds again. The retry/backoff in `src/hd.js` is built on
this.

## C. Source URL reachability

Goal: determine what the worker can fetch.

```
type=22, quality_ai_params={"1":{}}, gid=1234567890
```

| `source_url` | delivery | query |
|---|---|---|
| `https://download.samplelib.com/mp4/sample-5s.mp4` | 200 | result produced |
| `https://upload.lntrl.dev/f/2dhe3dc.mp4` | 200 | `21202 HTTP Error 403: Forbidden` |
| `https://pomf2.lain.la/f/jtn1034k.mp4` | 200 | `21202 <urlopen error [Errno 101] Network is unreachable>` |

Conclusion: `source_url` must be on a host Meitu's network can reach; the app's
own upload solves it.

## D. Upload flow

Goal: reproduce the app's upload.

### D1 - policy lookup

```
GET strategy.app.meitudata.com/upload/policy?app=vesdk&type=…&suffix=mp4
    &platform=android&version=1.2.0.9&app_version=3.22.5&support_s3_upload=true
    signed with 6184556760494309377
```

| `type` | result |
|---|---|
| `video`, `photo`, `wink`, `meitu`, … | `404 {"err_code":10004,"err_msg":"this upload policy isn't exist"}` |
| `vesdk-video`, `vesdk-photo` | `200`, Qiniu-only policy |
| `vesdk-wink-video`, `vesdk-wink-photo` | `200`, `order:["oss","qiniu"]` with Aliyun STS credentials |

The module name comes from `w83.f()` = `"vesdk"`, and the type from
`q5m.a.c()` / `q5m.a.b()`.

### D2 - upload

Qiniu multipart upload with `token` + `key` + `file` to
`up-qagw.meitudata.com`. The response callback returns the stored URL:

```
https://oss-vesdk-wink-priv.meitudata.com/mtlab_video/<key>.mp4?k=…&t=…
```

Uploading a JPEG through the video policy fails:

```
{"error":"MIME type not allowed: image/jpeg","status":403}
```

## E. End-to-end runs

| input | pipeline | result |
|---|---|---|
| 11.7 s, 720×720 video | HD level 1 (`type=22`, `{"1":{}}`) | 720×720 → **1080×1080**, 26.8 MB |
| 65 s, 480×480 test video | HD level 1 | 480×480, 38.8 MB |
| 65 s, 480×480 test video | AI超清 (level 4, key 54) | 480×480, 38.8 MB (the 2 s free cap was not enforced) |
| 60 s, 1080×1080, 143 MiB | HD level 1 | 1080×1080, 132 MiB |
| 720×720 JPEG | photo HD (`type=23`, `{"2":{"return_ext":1}}`) | 720×720 → **1440×1440**, 173 KB |

The `msg_id` for photos is prefixed `t_mt…`; videos use a UUID-style id.

## F. Endpoint discovery

| request | result |
|---|---|
| `GET /meitu_ai/quality_init` | `200`, feature list (`63001 高清`, `63002 超清`, `63003 人像增强`, `63009 图片AI超清`) |
| `GET /subscribe/func_list` | `200`, feature catalogue with `function_code` values |
| `GET /common/online_switch` | `200`, switch map (duration limits etc.) |
| `POST /subscribe/func_limit_batch_query` without gid | `400 设备gid错误` |
| `GET /meitu_ai/cloud_popup_text?ai_type=14` | `200` |

## G. Analytics gid token

`POST https://gondar.meitustat.com/token/refresh`

| body | response |
|---|---|
| empty | `200`, `00 00 00 08 00 02 00 c8` |
| well-formed AES+RSA frame (see doc 12) | `200`, identical 8 bytes |
| `rabbit.meitustat.com/token/refresh` | `404` |

The identical response for very different inputs indicates a generic rejection
(the state field is `200`, outside the accepted `1`/`2`). The analytics protocol is
therefore documented but not used; the numeric `gid` bypasses the need for it.
