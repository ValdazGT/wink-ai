# 01 - Overview

## What this project is

`wink-hd` is a Node.js client for **`vesdk.meitu.com`**, the cloud backend that
powers Wink's *画质修复* / **HD video** (AI repair) features. It was reconstructed
from the released Android application `com.meitu.wink` version 3.22.5 by static
analysis of the shipped binaries plus controlled requests to the live services.

It is a clean reimplementation: no Wink code, dex, or native library is
redistributed, and the app itself is never executed. Only the observable protocol
behaviour was reproduced.

## The feature under study

Wink's editor has a *画质修复* ("quality repair") menu. Behind it, a cloud task
takes the user's video, runs an AI pipeline on Meitu's servers, and returns an
enhanced file. The same menu also drives *超清* (super resolution), *降噪* (denoise),
*夜景增强* (night mode), *人像增强* (portrait enhancement), and *AI超清*.

To run such a task the app must:

1. **Upload** the source media so the worker can fetch it.
2. **Deliver** a task request describing what to do.
3. **Poll** for completion.
4. **Download** the result.

Every request must carry a signature produced by a native library
(`libnativeff.so`). That signer is the heart of this reverse-engineering work.

## End-to-end architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Wink (the original app)                                                   │
│                                                                           │
│  MenuQualityRepairFragment                                                │
│        │                                                                  │
│        ▼                                                                  │
│  com.meitu.videoedit.cloud.level.*      UI level model (HD/超清/...)       │
│        │                                                                  │
│        ▼                                                                  │
│  fb1  (AiRepairHelper.kt)               builds:                           │
│        │                                  • Operation[]  {type, level}    │
│        │                                  • Map<pollingType, AiRepairParam>
│        ▼                                                                  │
│  CloudTask  ──► RealCloudHandler.delivery()                               │
│        │                                                                  │
│        ├── upload  (Puff SDK: upload/policy → Qiniu/OSS)                   │
│        └── zhm.n(...)  POST /meitu_ai/delivery                            │
│                   │                                                       │
│                   ▼                                                       │
│             SigInterceptor (v9k)  ──► libnativeff.so  (MD5 signer)         │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌───────────────────────────────────────────────────────┐
        │ Meitu cloud                                           │
        │   strategy.app.meitudata.com   upload policy          │
        │   up-qagw.meitudata.com        object storage ingress │
        │   oss-vesdk-wink-priv…         stored source          │
        │   vesdk.meitu.com              delivery + query       │
        │   oss-vesdk-wink-bj…           HD result              │
        └───────────────────────────────────────────────────────┘
```

`wink-hd` implements the right-hand side of that diagram in Node.js:

```
src/sig.js       Signer        = libnativeff.so reimplementation
src/secrets.js   Key table     = the 108 clientId → secret pairs
src/upload.js    Upload        = the Puff upload flow
src/delivery.js  Request body  = RealCloudHandler + fb1
src/hd.js        Orchestration = delivery → poll → download
src/api.js       HTTP client   = the Retrofit interface + interceptors
```

## What is verified, and how

| claim | evidence |
|---|---|
| signature algorithm | independent Python and Node implementations agree on 50 random inputs; both accepted by the live server (`code: 0`) |
| secret table | extracted from the library's runtime-built table, cross-checked by using a key against the server (a wrong key yields `sig校验失败`) |
| delivery body shape | `type=22` without `quality_ai_params` is rejected (`invalid quality_ai_params`), with `{"1":{}}` accepted - matching the Java branch that only fills the field for `CloudType.AI_REPAIR` |
| upload flow | live `upload/policy` returns Qiniu/OSS credentials; a file uploaded through it is returned as an `oss-vesdk-wink-priv.meitudata.com` URL that the worker then fetches |
| guest access | a numeric `gid` yields `code: 0`; omitting it yields `1999`; a non-numeric value yields `gid invalid` |
| end-to-end | 11.7 s / 720×720 → 1080×1080 (26.8 MB); 65 s test clip; 143 MiB source → 132 MiB result |
| standalone features | each key in `src/features.js` ran upload → delivery → poll → download, and the result file was checked (see [18](18-free-features.md)) |

Detailed numbers are in [10 - Limits](LIMITS.md) and [11 - Experiments](11-experiments.md).

## What is **not** verified

* `scenario = pro` (`type=124` / `212`) and `scenario = quality_hd` (`type=1`) are
  implemented from the decompiled logic but were not exercised end-to-end.
* `src/gid.js` registers a device with `/refresh_gid` (`mintGid()` is called by
  `deliverWithRetry` after `1999`); the `Gnum-Token` half is implemented but not
  sent, because delivery does not need the header. See
  [12 - Analytics protocol](12-analytics-ugtr-protocol.md).
* Standalone features that still need extra input (masks, style params, material
  bundles) are listed with their server errors in
  [18 - Standalone cloud features](18-free-features.md).
* The app **does** run in an emulator, via ARM translation: an API 32
  `google_apis;x86_64` image ships `libndk_translation.so`, and the arm64 splits
  install on top of it. That is how the delivery payloads in
  [09](09-identity-and-guest.md) and [12](12-analytics-ugtr-protocol.md) were
  captured, and the setup plus its two traps (attach freezes the UI, and the
  Retrofit *interface* cannot be hooked) are written down in
  [02 - Artifact and tooling](02-artifact-and-tooling.md).

## Repository layout

```
wink-hd/
├── cli.js                    repo wrapper for the built CLI
├── settings.json             documented render settings (JSONC)
├── src/
│   ├── index.js              public module entry point
│   ├── cli.js                CLI implementation
│   ├── sig.js                signer
│   ├── secrets.js            108 clientId → secret
│   ├── api.js                VesdkClient (HTTP)
│   ├── delivery.js           request body builder
│   ├── upload.js             upload/policy → Qiniu/OSS
│   ├── hd.js                 delivery → poll → download
│   ├── settings.js           settings.json loader/validator + option normalization
│   ├── features.js           named standalone features (wire type, media, params)
│   ├── media.js              local file facts for delivery fields
│   ├── gid.js                device registration (mintGid), used on 1999 retry
│   └── index.d.ts            type declaration source
├── dist/
│   ├── esm/                  ESM build (index.js, cli.js, package.json)
│   ├── cjs/                  CommonJS build (index.cjs, cli.cjs)
│   ├── types/index.d.ts      copied from src/index.d.ts
│   └── settings.json         copy of the default settings
├── scripts/build.mjs         builds dist/esm and dist/cjs, copies types/settings
├── test/                     offline tests for both builds and helpers
├── tools/vesdk_sig.py        independent Python signer (cross-check)
└── docs/                     this documentation
```

## Module format

`src/` is ESM. `scripts/build.mjs` transpiles each file with esbuild into
`dist/esm/*.js` and `dist/cjs/*.cjs`; `package.json` maps `import` and `require`
to the two entry points. `dist/esm/package.json` marks the `.js` files there as
ESM. Types are declared in `src/index.d.ts` and copied to `dist/types/index.d.ts`.
