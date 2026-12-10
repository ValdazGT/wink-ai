# 13 — Verification

How each claim in this documentation was established, and what would falsify it.

## Independent implementations

There are two implementations of the signer:

* `src/sig.js` (shipped, used by the client)
* `tools/vesdk_sig.py` (reference, used only for checks)

They were written from the same disassembly but share no code. A parity harness
feeds both 50 random inputs (random path, 1–6 random value strings, fixed
timestamp) and compares the signatures:

```
node -e "…sign…"            > /tmp/ns.txt
python3 - <<'PY'            # compares every line
…
PY
# -> mismatches: 0
```

Both are additionally validated against the server: a signature produced by either
is accepted (`code 0`), and perturbing any ingredient (sort order, secret, nibble
swap, hex case) makes the server reject it.

## Server-side confirmation of the algorithm

Every part of the payload was probed by mutating one thing at a time:

| mutation | server response | tells us |
|---|---|---|
| all correct | `code 0` | the construction is right |
| values not sorted | `sig校验失败` | the sort is part of the contract |
| no nibble swap | `sig校验失败` | the swap is required, not cosmetic |
| wrong secret | `sig校验失败` | the lookup is by clientId and matters |
| empty secret | `sig校验失败` | a table miss is not accepted |
| uppercase hex | `sig校验失败` | the hex emitter is lowercase |
| signature over the wrong path form | `sig校验失败` | the path normalisation matters |

## Delivery shape confirmation

The `quality_ai_params` gate was confirmed by contrast, not by reading alone:

* `type=22` without the field → `invalid quality_ai_params`
* `type=22` with `{}` → `invalid quality_ai_params`
* `type=22` with `{"1":{}}` → accepted
* `type=124 / 212 / 46 / 1 / 14` → accepted without the field

This matches the Java branch `if (cloudTask.E() != CloudType.AI_REPAIR) return null;`
exactly, which is why the field is emitted only for the AI-repair engine.

## Upload confirmation

The upload flow was validated by observing all three stages:

1. `upload/policy` returns a policy (fails with `this upload policy isn't exist`
   for guessed module/type values, so the observed `app=vesdk`,
   `type=vesdk-wink-video` combination is the one the app uses).
2. The Qiniu multipart upload returns a `url` on
   `oss-vesdk-wink-priv.meitudata.com`.
3. A delivery using that URL is processed by the worker, proving it is reachable —
   contrast with third-party hosts that fail with `21202`.

## End-to-end

| run | inputs | observed output |
|---|---|---|
| video HD | 11.7 s, 720×720, 2.1 MB | 1080×1080, 26.8 MB |
| video HD | 65 s, 480×480 | 480×480, 38.8 MB |
| video AI超清 | 65 s, 480×480 | 480×480, 38.8 MB |
| video HD | 60 s, 1080×1080, 143 MiB | 1080×1080, 132 MiB |
| photo HD | 720×720 JPEG, 50 KB | 1440×1440, 173 KB |

Each run used an uploaded source (not a third-party URL), a numeric `gid`, and no
account token.

## Regression checks after refactors

The public behaviour is re-checked after any change. The package is ESM
(`"type": "module"`); the `require()` lines below only work on Node >= 22.12, where
`require(esm)` is stable.

```bash
for f in cli.js src/*.js index.mjs examples/*.mjs; do node --check "$f"; done
node -e "const s=require('./src/settings');const r=s.loadSettings();console.log(s.validate(r.settings))"
node -e "console.log(Object.keys(require('./src/index')).length)"
node --input-type=module -e "import {WinkHD,sign} from './index.mjs'; console.log(typeof WinkHD, typeof sign)"
node cli.js quality_init            # live smoke test
node examples/lowlevel.mjs
```

The signature parity check above is the one that catches accidental changes to the
most sensitive code.

## What is deliberately not verified

* `pro` and `quality_hd` delivery bodies: derived from the decompiled builder but
  never sent end to end.
* Duration/size edge cases beyond the tested inputs (see
  [10 — Limits](LIMITS.md)).
* The analytics token protocol: the request is well formed but the server refuses
  guest payloads, so it has no successful run to point at.
