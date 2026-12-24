# 15 - HD for images and videos

Practical guide to running the effect on either media type, via the module API
or raw requests. The difference is small but the server is strict about it.

## What actually differs

| | video | image |
|---|---|---|
| delivery `type` | `22` | `23` |
| upload policy `type` | `vesdk-wink-video` | `vesdk-wink-photo` |
| `quality_ai_params` keys (quality) | `1 / 11 / 13 / 54` | `2 / 12 / 24 / 55` |
| `AiRepairParam` for quality levels | level 3 → `open_degree`; 1,2 → `{}` | levels 1..3 → `return_ext: 1` |
| typical result | 720p → 1080p | 720×720 → 1440×1440 |
| `msg_id` shape | uuid-like | prefixed `t_mt…` |
| `video` option | `true` (default) | `false` (also selects the photo upload policy) |

Everything else (signer, `gid` gate, upload hosts, polling) is identical.

The upload policy carries a MIME allowlist, so image bytes sent through the video
policy are rejected with `MIME type not allowed: image/jpeg`. Pass `video: false`
or upload with `type: 'vesdk-wink-photo'` so the photo policy is used.

## Video

```js
import { render, WinkHD } from 'wink-ai';

// default: AI repair, HD level 1
await render('clip.mp4', { video: true, output: { file: 'clip_hd.mp4' } });

// super-HD
await render('clip.mp4', {
  video: true,
  operations: [{ kind: 'quality', level: 2 }],
  output: { file: 'clip_qhd.mp4' },
});

// HD + denoise
await render('clip.mp4', {
  video: true,
  operations: [{ kind: 'quality', level: 1 }, { kind: 'denoise', level: 1 }],
  output: { file: 'clip_hd_dn.mp4' },
});
```

### Request

```
POST /meitu_ai/delivery
type=22&source_url=<uploaded>&media_info={}&j420_trans=0
&quality_ai_params={"1":{}}
&ext_params={"operationList":[{"type":1,"level":1}]}
```

## Image

```js
import { render, WinkHD } from 'wink-ai';

await render('photo.jpg', { video: false, output: { file: 'photo_hd.jpg' } });
```

`video: false` sets both the upload policy and the delivery type. With the lower
level API pass `video: false` to `upload`/`process`, or upload with
`type: 'vesdk-wink-photo'`.

### Request

```
POST /meitu_ai/delivery
type=23&source_url=<uploaded>&media_info={}&j420_trans=0
&quality_ai_params={"2":{"return_ext":1}}
&ext_params={"operationList":[{"type":1,"level":1}]}
```

## Choosing the level

Levels are shared by both media types except for the polling key:

| level | meaning | video key | image key |
|---|---|---|---|
| 1 | HD / 高清 | `1` | `2` |
| 2 | super-HD / 超清 | `11` | `12` |
| 3 | portrait / 人像增强 | `13` (+ `open_degree`) | `24` |
| 4 | AI ultra-HD / AI超清 | `54` (video) / `55` (photo) | `{}` |

Level 4 (AI UHD) uses the `AI_REPAIR_MIXTURE` route for both media types:
`type=55` with `classical=1` for photos and `type=54` with `classical=1` for video.
Do not send `quality_ai_params` or `ext_params` on this route - for video they
make the task park forever. Level 4 on `type=23` is a no-op. Video AI UHD works
(480x480 -> 1440x1440) but the server rejects guest clips longer than 2 seconds
with `当前只能导入不超过2s视频`.

## Verifying a request without sending it

`hd.buildDelivery(url, options)` returns the exact body so the policy type, `type`
and `quality_ai_params` can be checked before spending a request:

```js
const hd = new WinkHD();
console.log(hd.buildDelivery('https://host/photo.jpg', {
  video: false,
  operations: [{ kind: 'quality', level: 4 }],
}));
```
