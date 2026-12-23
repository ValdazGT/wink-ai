# 02 - Artifact and tooling

## The artifact

| property | value |
|---|---|
| file | `Wink_v3.22.5(32205).apks` |
| package | `com.meitu.wink` |
| app name | Wink |
| versionName / versionCode | `3.22.5` / `32205` |
| minSdk / targetSdk | 32 / 36 |
| format | APK set (`.apks`, produced by Apktool M) |

### Splits

```
base.apk                 138 653 834 B   20 dex files, resources, assets
split_config.arm64_v8a.apk 44 405 705 B  native libraries (arm64-v8a only)
split_config.xxhdpi.apk      215 120 B   density resources
manifest.json / icon.png
```

There is **no x86_64 or armeabi-v7a** split: the app runs only on arm64 Android.

### Binaries that matter

| library | size | role |
|---|---|---|
| `lib/arm64-v8a/libnativeff.so` | 149 648 B | **the request signer** (`ElfReader` JNI) |
| `lib/arm64-v8a/libmtcrypt.so` | 367 464 B | DES/RSA helpers used by the account SDK |
| `lib/arm64-v8a/libsigner.so` | 1 145 112 B | unrelated (APK signing) |

SHA-256 of the signer:

```
641a1ef30e6090f7f1b23bff13c445564216cc078f793870f4dc4459f317a179
```

A quick look:

```
$ file libnativeff.so
ELF 64-bit LSB shared object, ARM aarch64, version 1 (SYSV), dynamically linked,
BuildID[sha1]=90f4d08c5286ebcbc9e0401e186049b6d8f894f5, stripped
```

It is stripped, imports `libandroid.so`, `liblog.so`, `libm.so`,
`libc++_shared.so`, `libdl.so`, `libc.so`, and exports a single global function:
`JNI_OnLoad`.

### ELF layout used during the work

```
[12] .rodata        0x002868  0x2700   strings, base64/decimal seeds, format strings
[15] .text          0x009f38  0x19598  code
[24] .data          0x02be58  0x00a0   relocated JNINativeMethod table
[25] .bss           0x02bef8  0x1dc8   the runtime-built secret table (@0x2bf10)
```

## Toolchain

| tool | version | used for |
|---|---|---|
| jadx | from `/home/boxd/opt/jadx` | decompiling all dex files to Java |
| `binutils-aarch64-linux-gnu` | 2.42 (`apt`) | `aarch64-linux-gnu-objdump` disassembly |
| radare2 | 5.5.0 (`apt`) | cross-references while locating the secret table |
| Ghidra | 12.2 PUBLIC | decompilation to pseudocode (`support/analyzeHeadless`) |
| OpenJDK | 25.0.5 (Temurin) | required by Ghidra 12.2 (`application.java.min=25`) |
| Node.js | 24 | the deliverable |
| Python | 3.12 | the cross-check implementation |

### Decompiling the Java layer

```bash
cd extracted
for d in dex/classes*.dex; do
  jadx -d jadx_all "$d"
done
```

`jadx` keeps original names in KDoc comments (`compiled from: ...`), which is how
the Kotlin source file names in this document were recovered.

### Disassembling the native library

```bash
aarch64-linux-gnu-objdump -d --start-address=0xceb0 --stop-address=0xd300 libnativeff.so
```

### Decompiling with Ghidra headless

Ghidra 12.2 requires JDK 25 and refuses older ones. With a script that dumps a
function to C (`re/DumpDecomp.java` in the working tree):

```bash
export GHIDRA_INSTALL_DIR=/path/to/ghidra_12.2_PUBLIC
export JAVA_HOME=/path/to/jdk-25

"$GHIDRA_INSTALL_DIR/support/analyzeHeadless" proj projname \
  -import libnativeff.so \
  -postScript DumpDecomp.java out.txt 0x10ceb0 0x109fd0 0x11b9b0
```

Ghidra loads the shared object at an image base of `0x100000`, so **file
addresses must be offset by `+0x100000`** when calling Ghidra tools. Keep this in
mind everywhere: the document quotes file/virtual addresses as they appear in
`objdump` (`0xceb0`), while Ghidra shows `0x10ceb0` for the same function.

### The emulator does work

The app is arm64-only, so the emulator needs an ARM translator. What runs it:

* image `system-images;android-32;google_apis;x86_64` - API 32 (Android 12L)
  google_apis ships `libndk_translation.so`; API 33 dropped it and API 30 is below
  the app's `minSdk` 32.
* the arm64 split (`split_config.arm64_v8a`) still installs and runs through the
  translator; install base + `split_config.arm64_v8a` + `split_config.xxhdpi`.
* `/dev/kvm` must be present; boot takes ~90 s on a 720×1280 AVD.

Driving the UI from a script is the slow part. `adb shell uiautomator dump` is the
only reliable eye - screenshots are useless for machine decisions here, and a
*stale* dump silently makes every tap land on the previous screen, so always dump
immediately before tapping (`/tmp/tap2.sh` in the working notes does dump → parse
→ tap in one go).

### Tracing the app's HTTP traffic

* The API the app talks to is Retrofit over an **obfuscated** okhttp copy:
  `defpackage.pbj` = `Request`, `pbj$a` = builder, `f7h` = `OkHttpClient`,
  `tbj` = `RequestBody`, `h84` = `okio.Buffer`. The unrenamed names
  (`okhttp3.Request$Builder`) do not resolve on device - classes live in the
  *default* package, so `Java.use('f7h')`, not `Java.use('defpackage.f7h')`.
* Do **not** try to hook the Retrofit interface method (`zhm.n` for
  `/meitu_ai/delivery`). Frida reports `[ok] zhm.n 1` and then never fires: an
  interface method has no implementation to replace. Hook a concrete layer - the
  app's own request helper (`k7h.b(String, byte[])`) catches most calls, or
  `f7h.a(pbj)` catches everything that goes through the vesdk client.
* Attach (`frida -U -p <pid>`) suspends the app's threads and the UI stops
  responding to `input tap`, which looks exactly like "the feature does nothing".
  Use spawn (`frida -U -f com.meitu.wink -l hook.js`) instead; then taps work and
  requests appear in the log.
* `logcat` is worth grepping alongside: `MtccAttribution buildHeadInfoForDelivery`
  prints the mtcc attribution JSON of the delivery call, and the VIP/subscription
  SDK logs paywall decisions (`is_vip`, `client_country_code`) that explain a
  render that never starts.
