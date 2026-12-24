# 15 - HD for images and videos

Practical guide to running the effect on either media type, via the CLI, the
module API, or raw requests. The difference is small but the server is strict
about it.

## What actually differs

| | video | image |
|---|---|---|
| delivery `type` | `22` | `23` |
| upload policy `type` | `vesdk-wink-video` | `vesdk-wink-photo` |
| `quality_ai_params` keys (quality) | `1 / 11 / 13 / 54` | `2 / 12 / 24 / 55` |
| `AiRepairParam` for quality levels | level 3 → `open_degree`; 1,2 → `{}` | levels 1..3 → `return_ext: 1` |
| typical result | 720p → 1080p | 720×720 → 1440×1440 |
| `msg_id` shape | uuid-like | prefixed `t_mt…` |
| `--photo` flag | not set | required when the extension is ambiguous |

Everything else (signer, `gid` gate, upload hosts, polling) is identical.

The upload policy carries a MIME allowlist, so image bytes sent through the video
policy are rejected with `MIME type not allowed: image/jpeg`. Pick the policy with
`--photo` or let the file extension decide.

## Video

### CLI

```bash
# default: AI repair, HD level 1
node cli.js hd-file clip.mp4 --out clip_hd.mp4

# super-HD
node cli.js hd-file clip.mp4 --level 2 --out clip_qhd.mp4

# HD + denoise
node cli.js hd-file clip.mp4 --ops quality:1,denoise:1 --out clip_hd_dn.mp4

# from an already uploaded URL
node cli.js hd https://oss-vesdk-wink-priv.meitudata.com/... --out out.mp4
```

### Module

```js
import { WinkHD } from 'wink-ai';

const hd = new WinkHD({ gid: '1234567890', video: true });
const up = await hd.upload('clip.mp4');
const res = await hd.process(up.url, { operations: [{ kind: 'quality', level: 1 }] });
await hd.download(res.result.media_data, 'clip_hd.mp4');

// or one call:
await hd.hdFile('clip.mp4', { out: 'clip_hd.mp4' });
```

### Request

```
POST /meitu_ai/delivery
type=22&source_url=<uploaded>&media_info={}&j420_trans=0
&quality_ai_params={"1":{}}
&ext_params={"operationList":[{"type":1,"level":1}]}
```

## Image

### CLI

```bash
node cli.js hd-file photo.jpg --photo --out photo_hd.jpg
```

`--photo` sets both the upload policy and the delivery type. The extension
(`.jpg`, `.png`, …) also triggers the photo path, but pass `--photo` explicitly for
files without a recognisable extension.

### Module

```js
import { WinkHD } from 'wink-ai';

const hd = new WinkHD({ gid: '1234567890', video: false });
const up = await hd.upload('photo.jpg', { type: 'vesdk-wink-photo' });
const res = await hd.process(up.url, { video: false });
await hd.download(res.result.media_data, 'photo_hd.jpg');

// or one call:
await hd.hdFile('photo.jpg', { out: 'photo_hd.jpg' });
```

### Request

```
POST /meitu_ai/delivery
type=23&source_url=<uploaded>&media_info={}&j420_trans=0
&quality_ai_params={"2":{"return_ext":1}}
&ext_params={"operationList":[{"type":1,"level":1}]}
```

## Choosing the level

Levels are shared by both media types except for the polling key:

| `--level` | meaning | video key | image key |
|---|---|---|---|
| 1 | HD / 高清 | `1` | `2` |
| 2 | super-HD / 超清 | `11` | `12` |
| 3 | portrait / 人像增强 | `13` (+ `open_degree`) | `24` |
| 4 | AI ultra-HD / AI超清 | `54` (video) / `55` (photo) | `{}` |

For photo level 4 the delivery uses the `AI_REPAIR_MIXTURE` route: `type=55` and
`classical=1`, rather than `type=23`. Level 4 on `type=23` is a no-op.

## Verifying a request without sending it

```bash
node cli.js hd-file photo.jpg --photo --dry-run
```

prints the resolved options and the exact body, so the policy type, `type`, and
`quality_ai_params` can be checked before spending a request.
