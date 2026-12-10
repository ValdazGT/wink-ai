# 09 — Identity and guest access

Three different identifiers appear in Wink's requests. Only two matter to
`wink-hd`, and neither requires a login.

## The three identifiers

### `client_id` — application record

Added by the `jwa` interceptor as a query/body parameter. In the app it is
`f4d.a.a()` (the account SDK client id, read from the `ACCOUNT_CLIENT_ID`
manifest meta-data). Wink also ships the value `1189857476`, which is the
MTCP/H5 client id (`w94.java` calls `MTCPWebHelper.init(application, "1189857476")`,
and `WebviewActivity`'s bridge hands `clientId = "1189857476"` to H5 pages).

`wink-hd` sends `1189857476`. The server accepts it for the routes used here;
sending only the 19-digit signing id instead is rejected with
`1000 未授权的应用app_id`.

### `gid` — device identity

A **numeric string**. The server uses it to attribute the task and to throttle
per device. The app gets a real `gid` from Meitu's analytics SDK
("Teemo"/UGTR); see below. For a guest caller any numeric value is accepted:

```
no gid                                    -> 1999  当前使用人数较多…
gid = 60830b3c9d9e1234   (hex-looking)    -> 400   gid invalid
gid = 23289b19-8617-…    (uuid)           -> 400   gid invalid
gid = <a random numeric string>           -> 200   code 0
same gid reused many times                -> 1999  (per-device throttle)

`1234567890` was the placeholder used throughout the early notes. It works, but
because it is shared by every copy of this client it now answers 1999 almost
always, so the client generates a fresh random numeric id per process instead.
```

Two different limits exist, and only one of them is about `gid`:

* **A dead id.** `1234567890` was used as the placeholder throughout the early
  notes. Every copy of this client sent it, so it is now throttled permanently:
  it answers 1999 even when the server is otherwise idle. Any fresh numeric id
  works, so `VesdkClient` generates one per process when none is pinned.
* **A capacity gate on task creation only.** `/meitu_ai/delivery` answers 1999
  while `/meitu_ai/quality_init`, `/subscribe/func_list`, `/common/online_switch`,
  `/meitu_ai/task_list` and `/meitu_ai/query` all keep returning `code 0`, so this
  is the render queue, not an IP or account block. Measured acceptance rate:

  | spacing between attempts | accepted |
  |---|---|
  | no pause | 0 / 15 |
  | 400 ms | 1 / 15 |
  | 1200 ms | 6 / 15 |

  Nothing else moves it. Rotating `gid`, a fresh `source_url`, a populated
  `media_info`, the `gnum` device param, the rest of the app's device params,
  `preview`, `force`, `invoke_from` and `type` were all tried and either changed
  nothing or matched the control. Sending another `client_id` is rejected
  outright with `1000 未授权的应用app_id`, so there is no second app record with a
  separate quota.

  The consequence: 1999 cannot be eliminated from the client. What the client
  controls is pacing, so `deliverWithRetry` retries at ~1 s, where roughly every
  second attempt is accepted, and only widens the delay afterwards.

That is the whole reason a login is unnecessary. The `gid` limit is per device, so
rotating to a fresh numeric value clears it — `src/hd.js` does that automatically
with exponential backoff.

### `Gnum-Token` / `Access-Token` — headers

* `Access-Token` — an account session. Optional; when present its value is folded
  into the signature (`v9k` includes it).
* `Gnum-Token` — the analytics device token (`nal.e(false)`), sent as a header and
  also signed. It is optional for the delivery path.

The `func_limit_*` quota endpoints do require a valid device token: without it
they answer `{"code":400,"error":"设备gid错误"}`. `wink-hd` does not call them.

## Where the app's real `gid` comes from

`nal.b()` returns the gid, `nal.e(false)` the gnum token. The values are produced
by Meitu's analytics SDK:

```
i2p (UpdateGidTokenHandler)
  └─ s0p (GidTokenNetWrapper)          builds the request JSON
       ├─ qyo → c2p   POST {gondar}/refresh_gid     # creates/refreshes the gid
      └─ s0p → i2p   POST {gondar}/token/refresh   # token for that gid
            └─ tro (BaseNetWrapper)   AES-CBC body in an RSA-signed frame
                 → zzo { state, ex, tk, cs, dm }   (tk = the token)
```

Hosts come from `com/teemo/setup/TeemoConfigFactory.java`; the keys are string
resources (`teemo_app_key`, `teemo_rsa_key`, `teemo_et_version`). Both payloads,
the frame, and the source of every device field are documented in
[12 — gid registration](12-analytics-ugtr-protocol.md). `src/gid.js` implements
the framing, but every request we sent is answered with the same 8 bytes
(`00 00 00 08 00 02 00 c8`), including garbage and empty bodies, so the refusal
happens before the frame is read.

This is the reason the app never sees 1999 and an anonymous client does: the app
holds a registered `gid` plus its `Gnum-Token`, which the server treats as a real
device. See the measurement table in
[12 — gid registration](12-analytics-ugtr-protocol.md#observed-behaviour-2024-12-wink-3225).

## Practical guidance

* Guest is the default and needs nothing.
* Use a fixed numeric `gid` for reproducibility, and let the client rotate it when
  the server throttles.
* If you have an account token, pass it as `token`; the client will sign it the
  way the app does.
* The `client_id` value is the one that decides whether the server authorises the
  request; `1189857476` is the value observed to work for `/meitu_ai/*` and
  `/subscribe/*`.
