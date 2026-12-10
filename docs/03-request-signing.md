# 03 — Request signing

Every `vesdk.meitu.com` request carries three extra parameters — `sig`,
`sigTime`, `sigVersion` — produced by `lib/arm64-v8a/libnativeff.so`. This chapter
derives that algorithm from scratch.

## 3.1 Java entry points

### `com/meitu/library/elf/ElfReader.java`

```java
public class ElfReader {
    static { kpo.c(); }                     // loads the native library

    public static String[] a(String path, byte[][] values, String clientId) {
        return nativeReadElfV1(path, values, clientId);
    }

    public static String[] b(String path, byte[][] values, String clientId, Context ctx) {
        return nativeReadElf(path, values, clientId, ctx);
    }

    private static native String[] nativeReadElf(String, byte[][], String, Object);
    private static native String[] nativeReadElfV1(String, byte[][], String);
}
```

Both natives return `String[3]`.

### Library loading

`kpo.c()` (a mangled constant holder) decodes the library name from an `int[]`:

```java
kpo.b = {109, 122, 103, 114, 101, 118, 117, 117};
// tw2.a(int[] v) = for each x: (char)(122 - (x - 97))
```

Decoding `109,122,103,114,101,118,117,117`:

```
122-(109-97)=110 'n'   122-(122-97)=97  'a'   122-(103-97)=116 't'
122-(114-97)=105 'i'   122-(101-97)=118 'v'   122-(118-97)=101 'e'
122-(117-97)=102 'f'   122-(117-97)=102 'f'
                                                      -> "nativeff"
```

so the file is `libnativeff.so`, loaded with `System.loadLibrary` or a ReLinker
fallback (`wxi.a(context, name)`).

### `com/meitu/secret/SigEntity.java`

```java
public static SigEntity generatorSig(String path, String[] values, String clientId) {
    byte[][] b = ...;                       // values[i].getBytes()
    return buildSigEntity(ElfReader.a(path, b, clientId));
}
private static SigEntity buildSigEntity(String[] r) {
    return new SigEntity(r[2], r[1], r[0]); // (sigTime, sigVersion, sig)
}
```

So the array order is `[sig, sigVersion, sigTime]`.

### Who calls it

`SigEntity.generatorSig(path, values, key)` is called from OkHttp interceptors:

| class | parameter names | key argument |
|---|---|---|
| `v9k` (`SigInterceptor.kt`) | `sig`, `sigTime`, `sigVersion` | injected per retrofit, e.g. `6363893335161044992` |
| `u9k` (push) | `sig`, `sig_time`, `sig_version` | `upi.d(context)` (from `PUSH_KIT_APP_ID`) |
| `g7m` (app update) | same | `6363893335676944384` |
| `hcd` (upload) | `sig`, `sigTime`, `sigVersion` | `6184556760494309377` |

`v9k.intercept` builds the value list like this:

```java
// values = [Access-Token header value (if present)] ++ [all query values in order]
//          ++ [all POST form values]                           (v9k.java)
String path = Uri.parse(url).getPath();
path = path.startsWith("/v") ? path.substring(path.indexOf('/', 2) + 1)
     : path.startsWith("/")  ? path.substring(path.indexOf('/') + 1)
     : path;
SigEntity s = SigEntity.generatorSig(path, values, this.key);
```

## 3.2 Locating the natives in the binary

`JNI_OnLoad` is the only exported symbol, at file offset **`0x1d3ac`**:

```
0x1d3ac: ...  bl 0x1477c        ; GetEnv(vm, &env, 0x10004)
0x1d414: ldr x0, [sp,#16]       ; vm
         ldr x1, [sp,#8]        ; reserved
         adrp x2, 0x3000 ; add x2, x2, #0xb5e   ; "com/meitu/library/elf/ElfReader"
         adr  x3, 0x2bea8       ; JNINativeMethod[2]
         mov  w4, #2
         bl   0x1465c           ; register_natives(vm, reserved, class, methods, n)
```

The method table lives in `.data` at `0x2bea8`; it is zero-filled on disk and
populated by `R_AARCH64_RELATIVE` relocations:

| slot | relocation | target |
|---|---|---|
| `0x2bea8` name[0] | addend `0x3718` | `"nativeReadElf"` |
| `0x2beb0` sig[0] | addend `0x41fb` | `"(Ljava/lang/String;[[BLjava/lang/String;Ljava/lang/Object;)[Ljava/lang/String;"` |
| `0x2beb8` fn[0] | addend `0x1bc64` | `nativeReadElf` body |
| `0x2bec0` name[1] | addend `0x3a86` | `"nativeReadElfV1"` |
| `0x2bec8` sig[1] | addend `0x35a9` | `"(Ljava/lang/String;[[BLjava/lang/String;)[Ljava/lang/String;"` |
| `0x2bed0` fn[1] | addend `0x1b9b0` | `nativeReadElfV1` body |

So:

* `nativeReadElf`   → **`0x1bc64`** (4 arguments, takes `Context`)
* `nativeReadElfV1` → **`0x1b9b0`** (3 arguments)

## 3.3 The JNI wrappers

### `nativeReadElfV1` @ `0x1b9b0`

Given `(env, clazz, jstring path, jobjectArray values, jstring key)`:

```
FUN_0011bb90(&vec)                     ; init a std::vector<std::string>
FUN_0011b580(env, &vec, values)        ; byte[][] -> vector<string> (UTF-8)
FUN_0011b28c(env, path, &vPath)        ; jstring -> std::string (via getBytes("utf-8"))
FUN_0010ce40(&sigTimeOut)              ; ""
FUN_0010ce40(&sigOut)                  ; ""
FUN_0010cb18(&version, "1.2")          ; rodata 0x36b4
FUN_0011b28c(env, key, &vKey)          ; jstring -> std::string
FUN_0010ceb0(vPath, vec, sigTimeOut, version, sigOut, vKey, 1)
FUN_0011b7d8(...)                      ; build String[]{sigOut, version, sigTimeOut}
```

`FUN_0011b580` walks the `byte[][]` with `GetArrayLength` / `GetObjectArrayElement` /
`GetByteArrayElements`, converting each element into a `std::string`, matching the
Java side's `values[i].getBytes()`.

`FUN_0011b28c` calls `String.getBytes(String)` in Java (`java/security` is not
involved here) and copies the returned byte array. The encoding string is the
literal `"utf-8"`.

### `nativeReadElf` @ `0x1bc64`

This is the same computation wrapped in an anti-tamper forest: it calls
`FUN_0011ae48(context)` and repeatedly `FUN_0011afb8(context, x)` /
`FUN_00119478(env, clazz, context, out)` under `rand()%10` opaque predicates. Those
branches only decide whether to run integrity checks and how to bail out; they do
**not** contribute to the signed payload. The actual assembly sequence for the
signature is identical to V1 (`FUN_0010ceb0`, then `FUN_0011b7d8`), which is
why the two variants produce the same signature for the same inputs.

`SigEntity.generatorSig` (3-arg) uses V1, i.e. no context and no anti-tamper; that
is the path used by the vesdk API.

## 3.4 The core: `FUN_0010ceb0` @ `0xceb0`

Arguments (from the AArch64 ABI and the call site):

| register | name | meaning |
|---|---|---|
| `x0` | `param_1` | `std::string` path |
| `x1` | `param_2` | `std::vector<std::string>` values |
| `x2` | `param_3` | out: sigTime string |
| `x3` | `param_4` | version string (`"1.2"`) |
| `x4` | `param_5` | out: sig string |
| `x5` | `param_6` | key string (the signing clientId) |
| `w6` | `param_7` | flag (always 1) |

Reconstructed pseudocode:

```c
// 1. version check
if (param_4.compare("1.2") != 0)
    param_4 = <empty>;                       // .bss 0x2bef8 (the "1.3" branch)

// 2. sigTime
gettimeofday(&tv, NULL);
snprintf(buf, 100, "%lu", tv.tv_sec * 1000 + tv.tv_usec / 1000);
if (param_7 & 1)
    param_3.assign(buf);                     // sigTime = decimal milliseconds

// 3. key special-case
FUN_0010d3dc(param_6, param_4);              // see 3.6

// 4. derive the secret
std::string derived;
if ((param_7 & 1) == 0) {
    derived = param_6;                       // unused path
} else {
    std::string tmp = FUN_0010cc2c(param_6);  // table lookup (3.5)
    derived = FUN_0010d5fc(tmp);              // copy/transform
}

// 5. assemble
std::sort(param_2.begin(), param_2.end());    // bytewise operator<
std::string msg = param_1;
for (v : param_2) msg += v;
msg += derived;
msg += param_3;                              // sigTime

// 6. hash + encode (FUN_0011382c)
char out[64] = {0};
FUN_0011382c(md5(data(msg), len(msg)), out);
// writes 32 lowercase hex chars: high nibble then low nibble per digest byte

// 7. nibble swap (loop at 0xd1c8)
for (i = 0; i <= 31; i += 2)
    swap(out[i], out[i+1]);

param_5.assign(out);                         // sig
```

### The MD5 emitter

`FUN_0011382c` @ `0x1382c`:

```
FUN_00111ea0(ctx)               ; MD5 init  A=0x67452301 B=0xefcdab89
                                ;            C=0x98badcfe D=0x10325476
FUN_00111f00(ctx, data, len)    ; MD5 update (64-byte blocks)
FUN_00113638(ctx, digest16)     ; MD5 final -> 16 bytes
for (i = 0; i < 16; i++) {
    sprintf(&out[2*i],   "%x", digest16[i] >> 4);
    sprintf(&out[2*i+1], "%x", digest16[i] & 0xf);
}
```

The `"%x"` format string is at rodata `0x2d7a`. The digest is therefore emitted as
the usual lowercase hex, and step 7 above then swaps each pair of digits.

### Why the nibble swap matters

Without the swap the server replies `sig校验失败`. Concretely, for a digest byte
`0xAB` the emitted `"ab"` becomes `"ba"`, so the final signature is not a normal
MD5 hex string. This was confirmed experimentally (see
[11 — Experiments](11-experiments.md), "no swap" row).

### `FUN_0011b7d8` — building the result

```
FUN_0010d4b0(param_6) -> jstring   // sig   (out param_4 of ceb0)
FUN_0010d4b0(param_5) -> jstring   // version
FUN_0010d4b0(param_4) -> jstring   // sigTime
String[0] = sig ; String[1] = version ; String[2] = sigTime
```

matching `SigEntity.buildSigEntity`.

## 3.5 The secret lookup

`FUN_0010cc2c` @ `0xcc2c` is a linear scan over **108** records of **48 bytes**
starting at the `.bss` symbol `0x2bf10`. Each record is two `std::string`s
(libc++ layout, 24 bytes each):

```
struct Entry {
    std::string hash;    // +0x00  (keyed hash of the clientId)
    std::string value;   // +0x18  (the secret used in the payload)
};
```

Pseudocode:

```c
std::string lookup(const std::string& key) {          // returns via x8 (sret)
    for (int i = 0; i < 0x6c; i++) {
        Entry* e = (Entry*)(0x2bf10 + i * 0x30);
        if (FUN_0010cce4(e, key) == 0)                // match
            return std::string(e->value);             // e+0x18
    }
    return std::string("");                           // FUN_0010cb18 fallback
}
```

`FUN_0010cce4` hashes the incoming key with `FUN_0010e0f4` and compares that
16-byte value against the entry's first field with `FUN_0010dfc0`, i.e. the table
is keyed by a *hash*, not by the plaintext clientId. That is irrelevant for the
reimplementation, because the entries themselves are enumerated in
[04 — Secret table](04-secret-table.md).

The table is built at load time by `FUN_00109fd0` @ `0x9fd0` from string literals
in `.rodata`; see the next chapter.

## 3.6 Key and version special cases

`FUN_0010d3dc` @ `0xd3dc`:

```c
if (key.length() < 5) {
    if (strcmp(key.c_str(), *(char**)(DAT_0012d350 + 0x88)) == 0) {
        key     = "10000";
        version = "1.3";               // rodata 0x4677
    }
}
```

Only relevant for short keys; all real client ids are 19 digits.

When `version != "1.2"` the payload gets an extra tag appended
(`"Tw5AY783H@EU3#XC"`, rodata `0x3ee5`) and `sigVersion` becomes `"1.3"`. The flag
`param_7` and the key path decide which branch applies; for the vesdk API it is
always the `"1.2"` branch.

## 3.7 Final algorithm

```
path    = URL path with the first segment stripped   ("/v1/x/y" -> "x/y")
values  = [Access-Token?] + all query values in order + all form values
key     = the signing clientId (19-digit string, e.g. 6363893335161044992)
sigTime = current epoch milliseconds, decimal

payload = path + join(sort(values)) + secret(key) + sigTime     (UTF-8 bytes)
digest  = MD5(payload)                                           (16 bytes)
sig     = hex(digest) with the two hex digits of every byte swapped
sigVersion = "1.2"
```

This is exactly what `src/sig.js` implements.

## 3.8 Signing client ids in use

| clientId | secret | used by |
|---|---|---|
| `6363893335161044992` | `Emgp*Euwy+$f8#bT` | `v9k` in `w63.c()` → the vesdk Retrofit (delivery, query, materials) |
| `6363893335676944384` | `bAElpVDmhGsO$b*K` | other interceptors (`g7m` app update, Wink web bridge, push) |
| `6184556760494309377` | `aTq3qEh_1ILmsPIt` | `hcd` upload policy, puff, CDN refresh |
| `6363893335257513984` | `OpCbWDVVvzoui95M` | `tyk` subscription (MTSub) |
| `6184556633574670337` | `qsF=+BcElEWFulmW` | vesdk retrofit variants (`lg9`, `hig`, …) |

The whole set is in [04 — Secret table](04-secret-table.md).
