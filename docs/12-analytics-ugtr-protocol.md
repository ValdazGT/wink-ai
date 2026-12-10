# 12 — Analytics gid-token protocol (Teemo / UGTR)

Wink obtains its real device id (`gid`) and device token (`gnum`) from Meitu's
analytics SDK, not from the vesdk API. This document records the protocol as
reconstructed from the dex. It is **not** used by `wink-hd` (a numeric `gid`
makes it unnecessary), and the guest payload is rejected by the server, but the
framing is documented for completeness.

## Hosts and keys

From `com/teemo/setup/TeemoConfigFactory.java` (`xzl` "UData" fields):

| field | value |
|---|---|
| `analytics` | `https://rabbit.meitustat.com` |
| `gnum` | `https://gondar.meitustat.com` |
| `gdi` | `https://gid-gdi-external.meitustat.com` |
| `ab` | `https://meepo.meitustat.com` |
| `tag` | `l_v2` |

Resource strings used by the crypto (`com/meitu/remote/*` / `com/meitu/library/analytics/base`):

| resource | id | value |
|---|---|---|
| `teemo_app_key` | `0x7f140fe2` | `844506C7C008CF1B` |
| `teemo_app_password` | `0x7f140fe3` | `ODE3NWYzOTYtYzFjNi00NTE3LWIxZjktNDllMjg2ZDA5YjJj` |
| `teemo_rsa_key` | `0x7f140fe4` | `MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQ…` (X.509 RSA-1024) |
| `teemo_et_version` | `0x7f0c0129` | `1` |

The RSA key is a 1024-bit public key (`openssl rsa -pubin` reads it as SPKI).

## Request framing (`defpackage/tro.java`)

```
aesKey = 16 random bytes        (tro.this.b; generated as hex(32 random chars))
aesIv  = 16 random bytes        (tro.this.f)
json   = the request JSON       (defpackage/s0p.java `d()`)

body      = AES-128-CBC(aesKey, aesIv, PKCS7(json))
signed    = uint64be(now_ms) || body
md5       = MD5(signed)                                  # 16 bytes
rsaBlob   = RSA-PKCS1(teemo_rsa_key, aesKey)             # 128 bytes

header =
    uint16be(teemo_et_version)          # 2
 || hex(teemo_app_key)                  # 8
 || uint64be(now_ms)                    # 8
 || md5                                 # 16
 || aesKey                              # 16
 || rsaBlob                             # 128   (total 178)

frame =
    0x04
 || uint32be(7 + len(header) + len(body))
 || uint16be(len(header))
 || header
 || body
```

The request is `POST {gnum_host}/token/refresh` with `Content-Type: text/plain`
and the frame as the raw body (`defpackage/k7h.java`).

## Request JSON (`defpackage/s0p.java`)

```json
{
  "gid": "",
  "sdk_version": "7.12.11",
  "old_info":     { "imei": "", "iccid": "", "android_id": "", "mac_addr": "",
                    "advertising_id": "", "g_uuid": "", "vaid": "", "oaid": "",
                    "aaid": "", "model": "" },
  "current_info": { … same fields for the new device … },
  "device_info":  { "device_model": "", "brand": "", "os_type": "Android",
                    "os_version": "", "carrier": "", "network": "",
                    "cpu_processor": "", "cpu_abis": "" },
  "android_update_count": "0"
}
```

`gid` is empty on a first registration; otherwise it is the previous id so the
server can link the change. `old_info` describes the device the old `gid` was
bound to.

## Response framing

`tro.b(byte[])` parses:

```
int32be  total
uint16be headerLen
uint16be state              # 1 or 2 = success, anything else = error code
bytes    signature          # headerLen - 2
bytes    body
```

The body is AES-128-CBC decrypted with the **same** `aesKey`/`aesIv` from the
request, and the signature is checked with `MD5withRSA` against `teemo_rsa_key`.
A successful body is JSON with `expires` and `token`, producing a `zzo` record
(`GidToken`), whose `tk` is the `gnum` token and whose `dm`/`cs`/`ex` track the
device model and expiry.

## Observed behaviour

`POST https://gondar.meitustat.com/token/refresh` responds to both an empty body
and a well-formed frame with the same 8 bytes:

```
00 00 00 08 00 02 00 c8
  total=8    hdr=2  state=200
```

`state 200` is outside the accepted `{1, 2}`, so the SDK would treat it as an
error. The `rabbit.meitustat.com` host returns `404` for the same path.

Because the vesdk server only checks that `gid` is numeric, this whole protocol is
optional. `src/gid.js` reproduces the framing and can be pointed at a host with
`fetchGidToken({ hosts: […] })` for further experimentation.

## Class map

| class | role |
|---|---|
| `i2p` | `UpdateGidTokenHandler`: retries, persists the token to `mta_gt_1685502953269` |
| `s0p` | builds the request JSON, parses the response JSON |
| `tro` | generic framing: AES + RSA + MD5 + binary header |
| `gzg` | HTTP response carrier |
| `k7h` | OkHttp POST of the raw frame |
| `qaq` | `m()` RSA PKCS1 encrypt, `h()` MD5withRSA verify |
| `o64.u` | MD5 |
| `e77.p` | hex string to bytes |
| `jxi.a` | random alphanumeric string (used as AES key/IV material) |
| `zzo` | `GidToken { state, ex, tk, cs, dm }` |
| `duo` | the in-memory device record (`GidInfoInternal`) |
