# wink-ai - documentation index

Full reverse-engineering write-up for the `vesdk.meitu.com` client in this
repository, built from the shipped Wink 3.22.5 artifact.

Read in order for the complete picture, or jump to a topic.

| # | document | what is inside |
|---|---|---|
| 01 | [Overview](01-overview.md) | what the project does, the feature under study, end-to-end architecture, what is verified vs. not |
| 02 | [Artifact and tooling](02-artifact-and-tooling.md) | the APK splits, which binaries matter, hashes, the exact toolchain and commands used |
| 03 | [Request signing](03-request-signing.md) | complete derivation of the native signer: JNI map, function addresses, algorithm, edge cases |
| 04 | [Secret table](04-secret-table.md) | where the 108 `clientId → secret` pairs live in the binary and the full table |
| 05 | [API reference](05-api-reference.md) | every endpoint used, parameters, response shapes, observed behaviour |
| 06 | [Delivery](06-delivery.md) | `POST /meitu_ai/delivery` in depth: all fields, `type` mapping, `quality_ai_params`, operations |
| 07 | [Upload](07-upload.md) | the app's `upload/policy` → Qiniu / Aliyun OSS flow and why third-party hosts fail |
| 08 | [Cloud task lifecycle](08-cloud-task-lifecycle.md) | from `MenuQualityRepairFragment` to the result file, class by class |
| 09 | [Identity and guest access](09-identity-and-guest.md) | `client_id`, `gid`, `Gnum-Token`, the analytics SDK, why a numeric `gid` is enough |
| 10 | [Limits](LIMITS.md) | duration, size and throttling limits with measurements |
| 11 | [Experiments](11-experiments.md) | chronological log of every live request and its result |
| 12 | [gid registration and the gnum token](12-analytics-ugtr-protocol.md) | `refresh_gid` vs `token/refresh`, the frame, and where every device field comes from |
| 13 | [Verification](13-verification.md) | how correctness was established: cross-implementations, parity checks, end-to-end runs |
| 14 | [Glossary](14-glossary.md) | obfuscated class/field/function names and what they really are |
| 15 | [HD for images and videos](15-images-and-videos.md) | the two media paths, side by side, with CLI and module examples |
| 16 | [Watching render progress](16-progress.md) | what the server exposes, the app's ETA formula, batch polling |
| 17 | [The app's HD video pipeline](17-hd-video-pipeline.md) | the chain, the pre-upload re-encode, the cover, and how 1999 surfaces |
| 18 | [Standalone cloud features](18-free-features.md) | the other render types, where the wire `type` really comes from (`/subscribe/func_list`), the material-bundle mechanism, and which of them run without an account |
| 19 | [Render options for the module](19-render-options.md) | the settings.json-shaped options object, named features, media probing, and result shapes |

## TL;DR

```
local file
  └─ upload/policy (strategy.app.meitudata.com)      signed with clientId 6184556760494309377
       └─ Qiniu/OSS upload  ->  oss-vesdk-wink-priv.meitudata.com/<key>
            └─ POST /meitu_ai/delivery                signed with clientId 6363893335161044992
                 └─ GET /meitu_ai/query (poll)
                      └─ response.media_info_list[0].media_data  -> HD file
```

No account is needed: a numeric `gid` satisfies the server's device gate, and the
signature is a plain MD5 over a well-defined byte string.
