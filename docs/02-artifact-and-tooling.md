# 02 — Artifact and tooling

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

### Notes on the emulator attempt

An Android emulator was set up (`sdkmanager`, `avdmanager`, x86_64 and arm64
Android 33 images) to run the app directly. It does not work:

* `arm64-v8a` image → `Avd's CPU Architecture 'arm64' is not supported by the
  QEMU2 emulator on x86_64 host`, and after patching the launcher check,
  `QEMU2 emulator does not support arm64 CPU architecture` from the engine itself.
* `x86_64` image → Android 33 AOSP has no ARM translation
  (`ro.dalvik.vm.native.bridge=0`, no `libndk_translation`/`libhoudini`), so the
  arm64-only APK cannot be installed.

Consequently, the tools above (static analysis + live HTTP) are the whole method.
