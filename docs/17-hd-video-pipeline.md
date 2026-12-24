# 17 - The app's HD video pipeline

What actually happens between tapping HD and getting the result back, read from the
dex. Useful for two reasons: it shows the steps a client must reproduce, and it
explains where `1999` surfaces.

## The chain

`ChainProgressManager.InterceptorProgressRange` names the stages and their slice
of the progress bar:

| stage | interceptor | progress |
|---|---|---|
| `COMPRESS_ORIGIN` | `g26` | 0-7 |
| `COMPRESS` | `b26` | 7-15 |
| `ZIP` | `gno` | 0-5 |
| `SUB_MEDIA_UPLOAD` | `kyk` | 15-25 |
| `UPLOAD` | `o5m` | 25-30 |
| `POLLING` | `v7i` | 30-70 |
| `DOWNLOAD` | `kk7` | 70-100 |

So the app **re-encodes the source before uploading**. `b26`/`g26` build a
`VideoBean` and call `jrb.i(jrb, bean, path, width, height, bitrate, fps, …)`
using the project canvas (`videoCanvasConfig.getWidth()/getHeight()/
getVideoBitrate()/getFrameRate()`), which is how the uploaded file ends up as a
predictable H.264 mp4 instead of whatever the gallery produced.

## Before delivery

* `RealCloudHandler.needCropCover()` returns true for `AI_REPAIR`, so
  `postTaskCover()` extracts a frame, writes a `temp_*.jpg`, uploads it, and
  `onPostCoverFinished()` stores it on the task. Delivery then carries
  `cover_info` and `cover_pic`.
* `fb1` (AI repair helper) turns the enabled operations into
  `ext_params.operationList` plus `quality_ai_params`; see
  [06 - Delivery](06-delivery.md).
* There is a client-side cap: `w2a` refuses to start when
  `RealCloudHandler.onlineTaskSize() > 4`, showing
  `video_edit__video_repair_too_many`.

## Delivery

`RealCloudHandler.delivery()` calls the Retrofit method
`zhm.n(type, return_ext, media_info, source_url, j420_trans, sr_mode, …)`, the
same body `wink-ai` builds.

## While polling

`v7i` (PollingInterceptor) polls `/meitu_ai/query`. Progress for that stage is
`1 - remaining_elapsed / predict_elapsed`, and it is clamped to at least 30
before it ever moves:

```java
int i = (int) cloudTask.A0;
if (i < 30) ref$IntRef.element = 30;
```

If the server leaves `predict_elapsed` at 0 the bar therefore sits still for the
whole render. See [16 - Watching render progress](16-progress.md).

## When the server refuses (1999)

There is **no silent retry**. `v7i.g(cloudTask, code, msg, retryable, tag)` marks
the task failed and cancels it, and `z9.m()` shows the message:

```java
String strZ = m31.z(R.string.video_edit__video_cloud_task_process_fail_retry);
if (cloudTask.U0 == 1999 && str != null && str.length() != 0) strZ = str;
ibn.b(1, null, strZ);
```

`1999` is also classified on the polling side (`v7i`, `z9`) and in the batch
controller (`s7`, `video_edit__video_cloud_task_process_fail_retry` /
`1999 提示内置toast`). The server can also send `disable_retry` in the response
body, which the app honours.

So a user of the app can see this message too. It is not something the app hides.

## Consequence for `wink-ai`

Two gaps against the app: we upload the original file (no pre-encode) and we do
not send a cover. Both were measured and neither changes the acceptance rate of
`/meitu_ai/delivery`; see the table in
[12 - gid registration](12-analytics-ugtr-protocol.md#the-delivery-gate-is-not-identity).
What `wink-ai` does instead of the pre-encode is documented in
[15 - HD for images and videos](15-images-and-videos.md).
