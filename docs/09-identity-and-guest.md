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
* **A capacity gate.** 1999 also fires when the endpoint is busy. Measured
  behaviour: after a burst of deliveries it keeps answering 1999 for about 90
  seconds, probing every 15 s does not reset it, and it clears on its own.
  Rotating the `gid` does not shorten it, so `deliverWithRetry` backs off on that
  timescale (15 s · 1.6ⁿ, capped at 45 s, with jitter) instead of retrying fast.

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
       └─ tro (BaseNetWrapper)         AES-CBC body in an RSA-signed frame
            └─ POST {gondar,rabbit}.meitustat.com/token/refresh
                 → zzo { state, ex, tk, cs, dm }   (tk = the token)
```

Hosts come from `com/teemo/setup/TeemoConfigFactory.java`; the keys are string
resources (`teemo_app_key`, `teemo_rsa_key`, `teemo_et_version`). The framing is
documented in [12 — Analytics protocol](12-analytics-ugtr-protocol.md);
`src/gid.js` implements it, but the guest payload is refused by the server
(`0000 0008 0002 00c8`), so it is kept as a reference only.

## Practical guidance

* Guest is the default and needs nothing.
* Use a fixed numeric `gid` for reproducibility, and let the client rotate it when
  the server throttles.
* If you have an account token, pass it as `token`; the client will sign it the
  way the app does.
* The `client_id` value is the one that decides whether the server authorises the
  request; `1189857476` is the value observed to work for `/meitu_ai/*` and
  `/subscribe/*`.
