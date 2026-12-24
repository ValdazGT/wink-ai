# Examples

All examples are standalone Node scripts. Run them from the repository root:

```sh
node examples/<file>.mjs [arguments]
```

They use a guest device id automatically (registered on first use and cached in
`~/.wink-ai/gid`), so no account is needed. Every script prints a short usage line
when called without arguments.

| file | what it shows |
|---|---|
| [render-options.mjs](render-options.mjs) | the settings.json-shaped options object, and how feature/gear/params resolve into a delivery body, with no network call |
| [feature-photo.mjs](feature-photo.mjs) | one named photo feature end to end (`render` + download) |
| [feature-video.mjs](feature-video.mjs) | one named video feature end to end; media fields are read from the clip |
| [hd-image.mjs](hd-image.mjs) | classic HD / AI repair for a photo with an operations object |
| [hd-video.mjs](hd-video.mjs) | classic HD / AI repair for a video, with a progress callback |
| [progress.mjs](progress.mjs) | watch an existing task by `msg_id` and print formatted progress lines |
| [upload.mjs](upload.mjs) | upload a local file through Wink's storage and print the URL |
| [lowlevel.mjs](lowlevel.mjs) | signer, delivery body builder, raw HTTP client and the manual upload → process composition |

## What the output lines mean

`msg_id` is the task id accepted by `/meitu_ai/query`; keep it to resume watching
with `progress.mjs` or `hd.progress(msgId)`. `result url` is the task's output media
URL. `saved` and `bytes` appear when `output.file` is set. `fields` in
`render-options.mjs` is the exact form body that would be posted to
`/meitu_ai/delivery`.

## Long-running examples

A render is a queue job: `feature-photo.mjs` can finish in a few seconds,
`hd-video.mjs` and `feature-video.mjs` usually take tens of seconds to minutes.
The polling interval defaults to 5 seconds; pass a smaller value in the options
object if you want faster updates. All examples accept any file path or URL the
options support, and explicit options override constructor options.
