# 12 — gid registration and the gnum token (Teemo / UGTR)

Wink does not get its device identity from the vesdk API. It registers with
Meitu's analytics SDK (Teemo, internally "UGTR"/"UGR") at first launch, which
returns a `gid`, and then fetches a token for that `gid` which it sends on every
API call as the `Gnum-Token` header.

This matters beyond bookkeeping: `/meitu_ai/delivery` answers `1999` ("too many
users, install the official client") to callers that only send an arbitrary
numeric `gid`, while the app — guest, no account — passes immediately. The
device identity is the difference, so this document records the protocol and,
in particular, where every field comes from.

`wink-hd` uses the `refresh_gid` half of this: `src/gid.js` `mintGid()` registers
a device and `deliverWithRetry` calls it after a `1999` refusal. The token half
(`/token/refresh` → `Gnum-Token`) is implemented for completeness; delivery works
without that header.

## The two endpoints

| endpoint | builder | handler | log tag | purpose |
|---|---|---|---|---|
| `POST {gnum}/refresh_gid` | `qyo` | `c2p` (`UGR`) | `UGR` | compare the stored device against the current one; issue a **new `gid`** when the device changed or none exists |
| `POST {gnum}/token/refresh` | `s0p` | `i2p` (`UGTR`) | `UGTR` | fetch the **token** for an existing `gid` |

Order: `refresh_gid` first (produces `gid`), then `token/refresh` (produces the
token). `c2p` compares `android_id`, `mac_addr`, `g_uuid`, `iccid`, `imei`,
`vaid`, `oaid`, `aaid` and `model`; if any differ it logs `"C: device changed!"`
and re-registers, otherwise `"G n u on check"`. The token is persisted under
`mta_gt_1685502953269`, the `gid` under the `GID` key of the SDK store.

## Hosts and key material

`com/teemo/setup/TeemoConfigFactory.java` builds the `xzl` ("UData") record:

| field | production | test |
|---|---|---|
| `analytics` | `https://rabbit.meitustat.com` | `http://test.rabbit.meitustat.com` |
| `gnum` | `https://gondar.meitustat.com` | `http://test.gid.meitustat.com` |
| `gdi` | `https://gid-gdi-external.meitustat.com` | `https://test-gid-gdi-external.meitustat.com` |
| `ab` | `https://meepo.meitustat.com` | `http://test.meepo.meitustat.com` |
| tag | `l_v2` | — |

Backup hosts are appended to every host list (`xzl.a(host, csv, path)`):
`https://gm.meiba.com` and `https://gm.meitubase.com`. So a registration is tried
against `gondar`, then the two `gm.*` mirrors, in that order.

`n0p.c()` reads the crypto material from resources. Resolved from
`split/resources.arsc` for `com.meitu.wink`:

The arsc holds two consecutive triples. Resolved by id from
`split/resources.arsc`, in the order the names appear in the table:

| id | name | value |
|---|---|---|
| `0x7f140fe2` | `teemo_app_key` | `844506C7C008CF1B` |
| `0x7f140fe3` | `teemo_app_password` | `ODE3NWYzOTYtYzFjNi00NTE3LWIxZjktNDllMjg2ZDA5YjJj` |
| `0x7f140fe4` | `teemo_rsa_key` | `MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCIG21isWaUasAwETI38MyRC6mSW4iibBzBD08Pco3Kz/4f+bP39zLT7NACtVtQ3C1L20g99r2OStlcPrzWs76GnjR6ypsMNh8SxWI4w72IEuyF4yoaQKHYNmiQDApM8IlkPIdEN8NptVLNkKk5XyVj/cP/KCzRy0Ig4qbak5VFgQIDAQAB` |
| `0x7f140fe6` | `teemo_test_app_key` | `9D035E4CECA879DB` |
| `0x7f140fe7` | `teemo_test_app_password` | `MzQ0NmNlNzYtMjlhZC00ZjA2LTg5YTctODNkNGI4NWUyZmNh` |
| `0x7f140fe8` | `teemo_test_rsa_key` | `MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCc3UgZUuqsHpZQ4uburoqlemeDmgwowXdaAhBvmn0UhTfA+bwP4HnCuCgx6FOVDHroq0oyKShNX3/aspk+6tUQXQMG4EN0KGI1gG5TZCPTnup7Xt43jnjYDWAu2SpYcrcxmCm/4/PMcPB+9Rj7uc/4DSStHBbEqV4OnWmmEHscXQIDAQAB` |
| `0x7f0c0129` | `teemo_et_version` | `1` |

The first triple is what a normal build uses; the second is only read when the SDK
runs in test mode. `src/gid.js` defaults to the production pair and exposes the
test one through `buildRequest(json, { test: true })`. Both are RSA-1024 in SPKI
form for the `_rsa_key` entries.

The `teemo_test_*` resources hold a second pair (`9D035E4CECA879DB` and a
different RSA key); they are only read when the SDK runs in test mode
(`oalVar.g()`), which selects the `test.*` hosts.

## Request framing (`defpackage/tro.java`)

```
aesKey = 16 random bytes      # this.b, from hex(32 random chars)
aesIv  = 16 random bytes      # this.f
json   = qyo.d() or s0p.d()

body    = AES-128-CBC-PKCS7(aesKey, aesIv, json)
signed  = uint64be(now_ms) || body
md5     = MD5(signed)                        # o64.u
rsaBlob = RSA-PKCS1(teemo_rsa_key, aesKey)   # 128 bytes

header  = uint16be(teemo_et_version)
       || hex(teemo_app_key)                 # 8 bytes
       || uint64be(now_ms)
       || md5                                # 16
       || aesKey                             # 16
       || rsaBlob                            # 128   (178 total)

frame   = 0x04
       || uint32be(7 + len(header) + len(body))
       || uint16be(len(header))
       || header
       || body
```

Sent by `k7h.b(url, frame)` as `POST` with `Content-Type: text/plain` and no
other headers (`defpackage/k7h.java`; the media type comes from the class's
static `b` field).

## Request payload

Both payloads share the same outer shape. `/refresh_gid` adds `p_ver` and
`old_token`, and `current_info` additionally carries `deviceInitTime`.

### `/token/refresh` — `s0p.d()`

```json
{
  "gid": "",
  "sdk_version": "7.12.11",
  "old_info":     { …device record… },
  "current_info": { …device record… },
  "device_info":  { "device_model": "", "brand": "", "os_type": "Android",
                    "os_version": "", "carrier": "", "network": "",
                    "cpu_processor": "", "cpu_abis": "" },
  "android_update_count": "0"
}
```

### `/refresh_gid` — `qyo.d()`

Same, plus:

```json
{
  "current_info": { …, "deviceInitTime": "<epoch ms>" },
  "p_ver": 1,
  "old_token": "<previous token or \"\">"
}
```

`old_info` is the record the existing `gid` is bound to (`{}` on a first run),
`current_info` the device as it is now, and `gid`/`old_token` are empty on a
first registration.

## Where each field comes from

The device record is `defpackage/duo.java`; `qyo`/`s0p` serialise its fields.
Every value below is read at call time, and every privacy-gated one degrades to
`""` when the SDK's `PrivacyControl` flag is off.

| JSON key | source |
|---|---|
| `imei` | hard-coded `""` (Android 10+ restriction) |
| `iccid` | hard-coded `""` |
| `mac_addr` | hard-coded `""` |
| `android_id` | `ra7.f(context, "", oal)` → `Settings.Secure.ANDROID_ID`, 16 hex chars |
| `advertising_id` | `hyo.k`, else `l5h.d(oal)` → persisted `DEVICE_ID_ADVERTISINGID`, else the Google ad id; `""` without Play services |
| `g_uuid` | persisted `D_G_UUID` (`dyh.k`) — a UUID generated once and reused |
| `oaid` | persisted `DEVICE_ID_OAID` (`dyh.f`), else `l5h.b(oal)` when `SDK_INT >= 28`, else `""` |
| `vaid` | persisted `DEVICE_ID_VAID` (`dyh.g`), else `""` |
| `aaid` | persisted `DEVICE_ID_AAID` (`dyh.h`), else `""` |
| `model` | `qa7.b(oal)` → `Build.MODEL`, `""` when hardware access is denied |
| `deviceInitTime` | `duo.o`, derived once from the APK install timestamp and kept in the static `duo.p` |

| `device_info` key | source |
|---|---|
| `device_model` | `qa7.b(oal)` → `Build.MODEL` |
| `brand` | `qa7.a(oal)` → `Build.BRAND` |
| `os_type` | literal `"Android"` |
| `os_version` | `qa7.c(oal)` → `Build.VERSION.RELEASE` |
| `carrier` | `sa7.a(context, oal)` → `TelephonyManager` SIM operator name; `null` unless the telephony feature exists and the privacy flag allows it |
| `network` | computed from `ConnectivityManager`: `wifi`, `cellular`, `vpn`, `ethernet`, `NoNetwork`, or `other` |
| `cpu_processor` | `na7.b()` → `Hardware` line of `/proc/cpuinfo` |
| `cpu_abis` | `na7.d(oal)` → `Arrays.toString(Build.SUPPORTED_ABIS)`, i.e. the Java form `"[arm64-v8a, armeabi-v7a]"` with brackets and spaces |

Two details that are easy to get wrong: `cpu_abis` is not a plain comma list, and
`android_update_count` is the persisted `N_ANDROID_UPDATE_COUNT` (`dyh.m`) or
`"0"`.

## Response framing

`tro.b(byte[])` parses:

```
int32be   total
uint16be  headerLen
uint16be  state          # 1 or 2 = success; anything else is an error code
bytes     signature      # headerLen - 2
bytes     body
```

`state` values understood by the handlers: `1`/`2` success, `100` "s is err",
`202` "clear local info and try again", anything else "other error". The body is
AES-128-CBC decrypted with the same `aesKey`/`aesIv`, and the signature is
verified with `MD5withRSA` against `teemo_rsa_key`. A success body is JSON with
`expires` and `token`, giving the `gnum` token.

## Observed behaviour (2024-12, Wink 3.22.5)

`/refresh_gid` is live: it answers `200` while every other path on the host
answers `404`.

```
gondar.meitustat.com /                -> 404
gondar.meitustat.com /refresh_gid     -> 200, 8 bytes
gondar.meitustat.com /v2/refresh_gid  -> 404
```

For a long time every attempt got these same 8 bytes back:

```
00 00 00 08 00 02 00 c8     total=8, headerLen=2, state=200
```

`state 200` is outside the accepted `{1, 2}`. Because it did not change with the
content — a garbage frame and an empty body produced it too — the conclusion drawn
at the time was that the server refused before reading the frame, and that
registration was closed to anything but the app. **That conclusion was wrong.**

### The bug: header carries the IV, not the key

`tro.c()` builds the header as:

```java
byte[] bArr  = this.f;   // IV
byte[] bArr2 = this.b;   // AES key
byte[] bArrT = iok.t(bArr2, jsonData, bArr);   // encrypt with KEY=bArr2, IV=bArr
byte[] bArrM = qaq.m(this.d, bArr2);           // RSA-encrypt the KEY
byteBufferWrap.put(bArr);    // plaintext slot <- IV
byteBufferWrap.put(bArrM);   // RSA slot       <- key
```

The 16 plaintext bytes in the header are the **IV**; the RSA blob carries the
**key**. `wink-hd` had the two swapped: it sent the key in plaintext and
RSA-encrypted the key as well. The server therefore used the key as the IV while
the body had been encrypted with a different IV, failed to decrypt it, and
answered with the bare `state 200` — which the handler treats as an error, so the
device was never registered. Every "it does not change with the content"
observation above is explained by this: the content never mattered because
decryption failed first.

### Proof

Captured the real request by running the app in an emulator and hooking `tro`'s
HTTP call with Frida (`defpackage.k7h.b(String, byte[])`). Against the captured
payload, changing only the plaintext slot:

```
plaintext = KEY (the old code)  -> HTTP 200, len 8,   state 200
plaintext = IV  (matching tro)  -> HTTP 200, len 264, state 1
                                   {"gid":"15998643829539188",
                                    "tokenInfo":{"expires":518400,"token":"…"}}
```

The response decrypts with the same key/IV, so it is a genuine success.

### Result

`mintGid()` registers a device and returns the id, and the server treats it like
any other registered device:

```
device baru #1  STATE 1  gid = 10296973829544847  token expires=518400
device baru #2  STATE 1  gid = 17064523829544849  token expires=518400
```

Delivery with freshly minted ids, against a random one in the same window:

| `gid` | accepted |
|---|---|
| minted by `mintGid()` | 10/10 and 9/10 |
| a real `gid` copied from the app on a phone | 17/20 |
| random numeric | 8/20, and 3/20 – 0/10 in other runs |

So the gate the earlier sections describe is real — an unregistered id is served
from a limited pool — but registration is not closed. The only reason it looked
closed was a two-field mistake in this client.

### Getting the device fields right

The captured payload differs from what this client used to send in three ways,
all now mirrored in `qyo.d()`/`s0p.d()`:

* `old_info` holds every key with an empty value, not `{}`;
* `android_update_count` is `""` on a first run, not `"0"`;
* `g_uuid` is `ra7.b()`: `"a0" + crc32hex("tatstm01" + uuid) + "-" + uuid`.

### Ruled out while chasing the wrong theory

These were all measured against an *unregistered* id, so they said nothing about
the gate; they are listed because they are still true:

| variable | result |
|---|---|
| `gnum` present, absent, or different | same rate |
| `cover_info` + `cover_pic` | 5/14 vs 6/14 without |
| warm-up calls first | 4/10 vs 4/10 |
| `MT-User-Agent` + `filter_scheme` verbatim | 6/14 vs 7/14 |
| `X-Forwarded-For` / `X-Real-IP` | ignored |
| HTTP/2 | the server negotiates `http/1.1` over ALPN |
| idle 15 minutes | 3/8, same as baseline |
| the serving pod | the same pod returns both `0` and `1999` |
| IPv4 vs IPv6, and each CDN IP in turn | same rate, all via `PS-AMS` |
| the phone's own network via a tunnel | 13/28 vs 9/28 direct — no advantage |
| appKey / RSA pair (production vs test) | identical behaviour |
| content-type, TLS stack, magic byte, version word | identical behaviour |

### What the app does with `1999`

It does not silently retry. `v7i.g()` records the code and the server text on the
task, cancels it, and `z9.m()` toasts it (the server's text for `1999`, otherwise
`video_edit__video_cloud_task_process_fail_retry`). So a user on the app can see
this message too; it is not a client-side difference.

## Class map

| class | role |
|---|---|
| `c2p` | `UGR` handler: refreshes/creates the `gid`, compares old and new device |
| `qyo` | builds the `/refresh_gid` JSON, parses its response |
| `i2p` | `UGTR` handler: retries, persists the token to `mta_gt_1685502953269` |
| `s0p` | builds the `/token/refresh` JSON, parses its response |
| `tro` | generic framing: AES + RSA + MD5 + binary header |
| `duo` | the device record that both payloads serialise |
| `k7h` | OkHttp POST of the raw frame (`Content-Type: text/plain`) |
| `gzg` | HTTP response carrier |
| `qaq` | `m()` RSA PKCS1 encrypt, `h()` MD5withRSA verify |
| `o64.u` | MD5 |
| `e77.p` | hex string to bytes |
| `jxi.a` | random alphanumeric material for the AES key/IV |
| `zzo` | `GidToken { state, ex, tk, cs, dm }` |
| `dyh` | persisted keys: `GID`, `D_ANDROID_ID`, `D_G_UUID`, `DEVICE_ID_OAID/VAID/AAID/ADVERTISINGID`, `N_ANDROID_UPDATE_COUNT` |
| `ra7` / `qa7` / `sa7` / `na7` / `l5h` | device fields: android id, model/brand/os, carrier, cpu, ad id |
