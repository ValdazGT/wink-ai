# 16 — Watching render progress

How to see what a cloud task is doing between `delivery` and the result URL, and
what the server actually exposes.

## Short answer

`GET /meitu_ai/query` is the only status source. It is a poll endpoint — there is
no websocket, no callback to the client, and no `progress` field. What it returns
while a task runs:

| signal | where | meaning |
|---|---|---|
| `error_code` | response root | `29901` = record not visible yet, `0` = accepted |
| `media_info_list` | response root | non-empty + `error_code 0` = finished |
| `duration.waiting_time` | response | ms spent queued |
| `duration.alg_process_time` | response | ms the worker has spent so far |
| `duration.upload_time` / `repost_time` | response | source ingest / result re-post |
| `parameter.run_*_success` | response | per-stage flags, see below |
| `parameter.algorithm_detail.*_time_cost` | response | per-stage timings |
| `biz_performance_data.predict_elapsed` | response | ETA in ms, often `0` |
| `biz_performance_data.remaining_elapsed` | response | remaining ms, often `0` |
| `reopen_flag` | response | `1` = a cached/duplicate task was reused |
| `delay_flag` | response | server-side deferral |

Stage flags, in pipeline order:

```
run_hd_success  run_sr_success  run_denoise_success  run_lowlight_success
run_hd_plus_success  run_enhance_success  run_slomo_success
```

## The ETA the app shows

`RealCloudHandler` builds the percentage like this:

```java
progress = (1 - remaining_elapsed / predict_elapsed) * 100
```

with `predict_elapsed` taken from the **delivery** response (stored once in
`cloudTask.j0`) and `remaining_elapsed` from each query response.

`src/progress.js` reproduces exactly that. Measured values, though:

| workload | `predict_elapsed` | `remaining_elapsed` |
|---|---|---|
| HD video, 1080p source | `0` | `0` |
| AI超清 video | `0` | `0` |
| photo HD | `3000` | `0` (already finished) |

So for these engines the server usually leaves the ETA at `0` and the percentage
is unavailable; the snapshots fall back to `state`, stage flags and elapsed time.
Treat `percent` as best-effort, not as a guaranteed progress bar.

## Using it

### CLI

```bash
# watch a task you already have an id for
node cli.js progress <msg_id> --poll-ms 3000

# one-off snapshot, no polling loop
node cli.js progress <msg_id> --dry-run
```

`progress` prints one line per poll:

```
poll 3  running  40%  eta 30s  left 18s  alg 8s  stages hd+sr
poll 4  done  100%  eta 3s  alg 0s  stages hd_plus
result     : https://oss-vesdk-wink-bj.meituyun.com.cn/aigc_result/….mp4
profile    : {"media_data_width":1920,"media_data_height":1080,"media_data_size":23832093}
```

### Module

```js
import { watch, progressSnapshot } from 'wink-hd';

const snap = progressSnapshot(queryResponse, predictElapsed);
// { state: 'running', percent: 40, remainingMs: 18000, stages: ['hd','sr'], ... }

const res = await watch(client, msgId, {
  pollMs: 3000,
  predictElapsed,                       // from the delivery response
  onProgress: (snap, raw, n) => console.log(n, snap.state, snap.percent, snap.stages),
});
```

`WinkHD` exposes the same as `hd.progress(msgId, opts)`.

### Inside a normal run

`processVideo` / `hd.hdFile` already hand every poll to `onProgress`:

```js
await hd.hdFile('clip.mp4', {
  out: 'out.mp4',
  onProgress: (p, n) => {
    if (p.phase === 'delivery-retry') return console.log('throttled', p.attempt);
    console.log(n, p.error_code, p.duration?.alg_process_time, p.parameter?.run_hd_success);
  },
});
```

## Watching many tasks

Two extra endpoints exist for batch views:

### `POST /meitu_ai/query_batch`

Form field `msg_ids` (comma separated). Returns the task list in one round trip
instead of N queries.

```js
const r = await client.queryBatch([id1, id2, id3]);
```

### `GET /meitu_ai/task_list`

Parameters: `task_type` (the `RequestCloudTaskListType` value), `task_types`
(comma separated), `cursor`, `with_task_group`, `extra_task_list_types_switch`.
Returns the account/device task history, which is how the app renders its cloud
task list UI.

```js
const r = await client.taskList({ taskType: 0 });
```

Both are signed like every other request; neither is needed to produce a result.

## Error codes worth distinguishing

| code | meaning |
|---|---|
| `29901` | record not visible yet — keep polling |
| `29900` | `RECORD_NOT_FOUND`, e.g. polling a `msg_id` that never existed (`undefined`) |
| `21202` | worker could not fetch `source_url` |
| `0` + empty `media_info_list` | still running |

## Practical notes

* Poll every 3–5 s. Faster polling does not reveal more; the worker's timings are
  coarse (`hd_time_cost` in ms, often `0`).
* Tasks from Meitu's own storage finish in 1–5 s for 720p/1080p inputs, so a
  progress bar is rarely visible. The 127 s task in
  [11 — Experiments](11-experiments.md) was a remote source being downloaded by
  the worker.
* If `reopen_flag` is `1`, the server reused an existing task for the same input;
  the response can be immediate.