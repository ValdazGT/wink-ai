#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var import_api = require("./api.cjs");
var import_delivery = require("./delivery.cjs");
var import_sig = require("./sig.cjs");
var import_gid = require("./gid.cjs");
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_hd = require("./hd.cjs");
var import_progress = require("./progress.cjs");
var import_upload = require("./upload.cjs");
var import_features = require("./features.cjs");
var import_media = require("./media.cjs");
var settingsLib = __toESM(require("./settings.cjs"), 1);
const { loadSettings, toOpts, validate } = settingsLib;
const kindOf = (t) => /photo/i.test(String(t)) ? "photo" : "video";
function usage() {
  console.log(`wink-hd - vesdk.meitu.com client (HD / AI repair / standalone features)

usage:
  node cli.js hd-file [path] - upload the file, then run HD
  node cli.js hd [url] - HD from an already-uploaded URL
  node cli.js render <path|url> - upload if needed, then run --feature or the configured scenario
  node cli.js features - list the named render features
  node cli.js upload [path] - upload only, print the storage URL
  node cli.js quality_init - GET /meitu_ai/quality_init
  node cli.js func_list - GET /subscribe/func_list
  node cli.js online_switch - GET /common/online_switch
  node cli.js delivery <scenario> [url] - POST /meitu_ai/delivery
  node cli.js query <msg_id> - GET /meitu_ai/query
  node cli.js progress <msg_id> - poll one task and print live progress
  node cli.js sign <path> [value...] - print sig/sigTime/sigVersion
  node cli.js settings - print the resolved settings

defaults come from settings.json (JSONC, see the comments in that file).
every option can be overridden on the command line.

options:
  --settings <file> - settings file (default: ./settings.json)
  --dry-run - print what would be sent, no network calls
  --gid <numeric> - device id; default: register a new one (falls back to random)
  --token <token> - account Access-Token (optional; signed too)
  --ops <list> - operations, e.g. --ops quality:1,denoise:1,super:2
  --level <n> - quality level 1..4 -> polling 1/11/13/54
  --open-degree <n> - only applied to quality level 3
  --photo - photo pipeline (type 23) instead of video (22)
  --scenario <s> - ai_repair | pro | quality_hd | plain (needs --type)
  --feature <name> - named feature from \`features\`, e.g. super-res, color-enhance,
      old-photo-restore, frame-interpolation, cutout
  --gear <name> - feature gear where it exists (super-res: 1080p|2k|4k|8k)
  --params <k:v,...> - extra delivery form fields, e.g. sr_mode:2,material_id:123
  --sr-mode <1..4> - shorthand for --params sr_mode:<n>
  --type <n> - force the wire type
  --upload-type <t> - vesdk-wink-video | vesdk-wink-photo | vesdk-video | vesdk-photo
  --provider <p> - qiniu | oss
  --media-info <json> - media_info field (default {})
  --j420 <0|1> - j420_trans field
  --out <file> - download the result to <file> ("" disables)
  --poll-ms <n> --timeout-ms <n> --retries <n>
  --sign-id <id> --client-id <id>
  --json - machine-readable output
`);
}
function parseArgs(argv) {
  const cli = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => argv[++i];
    if (a === "--settings") cli.settingsPath = val();
    else if (a === "--gid") cli.gid = val();
    else if (a === "--token") cli.token = val();
    else if (a === "--level") cli.level = parseInt(val(), 10);
    else if (a === "--open-degree") cli.openDegree = parseInt(val(), 10);
    else if (a === "--scenario") cli.scenario = val();
    else if (a === "--feature") cli.feature = val();
    else if (a === "--gear") cli.gear = val();
    else if (a === "--params") cli.params = Object.assign({}, cli.params || {}, settingsLib.parseParams(val()));
    else if (a === "--sr-mode") cli.params = Object.assign({}, cli.params || {}, { sr_mode: val() });
    else if (a === "--type") cli.type = val();
    else if (a === "--ops") cli.operations = val().split(",").map((s) => {
      const [k, l] = s.split(":");
      return [k.trim(), parseInt(l || "1", 10)];
    });
    else if (a === "--photo") cli.video = false;
    else if (a === "--video") cli.video = true;
    else if (a === "--upload-type") cli.uploadType = val();
    else if (a === "--provider") cli.uploadProvider = val();
    else if (a === "--media-info") cli.mediaInfo = val();
    else if (a === "--j420") cli.j420Trans = val();
    else if (a === "--out") {
      cli.out = val();
      if (cli.out === "") {
        cli.download = false;
        cli.out = null;
      }
    } else if (a === "--poll-ms") cli.pollMs = parseInt(val(), 10);
    else if (a === "--timeout-ms") cli.timeoutMs = parseInt(val(), 10);
    else if (a === "--retries") cli.retries = parseInt(val(), 10);
    else if (a === "--sign-id") cli.signId = val();
    else if (a === "--client-id") cli.clientId = val();
    else if (a === "--json") cli.json = true;
    else if (a === "--dry-run") cli.dryRun = true;
    else if (a === "-h" || a === "--help") cli.help = true;
    else pos.push(a);
  }
  return { cli, pos };
}
function buildOpts(cli) {
  const loaded = loadSettings(cli.settingsPath);
  const settings = loaded.settings || {};
  const errors = validate(settings);
  if (errors.length) {
    console.error(`settings error (${loaded.path}):`);
    for (const e of errors) console.error("  - " + e);
    process.exit(2);
  }
  if (cli.level != null && !cli.operations) cli.operations = [["quality", cli.level]];
  const opts = (0, import_features.applyFeature)(Object.assign({}, toOpts(settings), cli));
  return { opts, settingsPath: loaded.path, settings };
}
const GID_CACHE = import_node_path.default.join(import_node_os.default.homedir(), ".wink-hd", "gid");
function cachedGid() {
  try {
    return import_node_fs.default.readFileSync(GID_CACHE, "utf8").trim() || null;
  } catch {
    return null;
  }
}
function cacheGid(gid) {
  try {
    import_node_fs.default.mkdirSync(import_node_path.default.dirname(GID_CACHE), { recursive: true });
    import_node_fs.default.writeFileSync(GID_CACHE, gid + "\n", { mode: 384 });
  } catch {
  }
}
async function clientOf(opts) {
  let gid = opts.gid;
  let source = gid ? "configured" : "";
  if (!gid) {
    gid = cachedGid();
    if (gid) source = "cached";
  }
  if (!gid) {
    const minted = await (0, import_gid.mintGid)();
    if (minted) {
      gid = minted.gid;
      source = "registered just now";
      cacheGid(gid);
    } else if (!opts.json) {
      console.error("gid: registration failed, falling back to a random id");
    }
  }
  if (gid && !opts.json) console.error(`gid: ${gid} (${source})`);
  return new import_api.VesdkClient({
    gid,
    token: opts.token,
    signId: opts.signId,
    clientId: opts.clientId
  });
}
function uploadOptsOf(opts, file) {
  const filename = opts.uploadFilename || (file ? file.split("/").pop() : void 0);
  const want = (0, import_upload.defaultUploadType)(file || filename, opts.video);
  const type = opts.uploadType && kindOf(opts.uploadType) === kindOf(want) ? opts.uploadType : want;
  return {
    type,
    provider: opts.uploadProvider,
    appVersion: opts.appVersion,
    useOss: opts.uploadProvider === "oss",
    filename,
    mime: opts.uploadMime || void 0
  };
}
function deliveryOptsOf(opts) {
  return {
    scenario: opts.scenario || "ai_repair",
    video: opts.video,
    operations: opts.operations,
    level: opts.level,
    openDegree: opts.openDegree,
    type: opts.type,
    mediaInfo: opts.mediaInfo,
    j420Trans: opts.j420Trans,
    feature: opts.feature,
    gear: opts.gear,
    params: opts.params
  };
}
async function main() {
  const { cli, pos } = parseArgs(process.argv.slice(2));
  const cmd = pos[0];
  if (!cmd || cli.help) {
    usage();
    process.exit(cmd ? 0 : 1);
  }
  const { opts, settingsPath } = buildOpts(cli);
  let clientP = null;
  const client = () => clientP || (clientP = clientOf(opts));
  if (cmd === "sign") {
    if (!pos[1]) {
      usage();
      process.exit(1);
    }
    console.log(JSON.stringify((0, import_sig.sign)(pos[1], pos.slice(2), opts.signId || "6363893335161044992"), null, 2));
    return;
  }
  if (cmd === "settings") {
    console.log("settings file: " + settingsPath);
    console.log(JSON.stringify(opts, null, 2));
    return;
  }
  if (cmd === "features") {
    const list = (0, import_features.featureList)();
    if (opts.json) {
      console.log(JSON.stringify(list, null, 2));
      return;
    }
    for (const f of list) {
      const gears = f.gears ? " [" + Object.keys(f.gears).join(", ") + "]" : "";
      console.log(`${f.key.padEnd(20)} type=${f.type.padEnd(3)} ${f.media.padEnd(5)} ${f.title}${gears}`);
    }
    return;
  }
  if (cmd === "quality_init") {
    const r = await (await client()).qualityInit();
    return print(r, opts);
  }
  if (cmd === "func_list") {
    const r = await (await client()).funcList();
    return print(r, opts);
  }
  if (cmd === "online_switch") {
    const r = await (await client()).onlineSwitch();
    return print(r, opts);
  }
  if (cmd === "query") {
    if (!pos[1]) {
      usage();
      process.exit(1);
    }
    const r = await (await client()).query(pos[1]);
    return print(r, opts);
  }
  if (cmd === "progress") {
    const msgId = pos[1];
    if (!msgId) {
      usage();
      process.exit(1);
    }
    if (opts.dryRun) {
      const q = await (await client()).query(msgId);
      const body = JSON.parse(q.body);
      console.log(JSON.stringify((0, import_progress.snapshot)(body.response, opts.predictElapsed), null, 2));
      return;
    }
    const res = await (0, import_progress.watch)(await client(), msgId, {
      pollMs: opts.pollMs,
      timeoutMs: opts.timeoutMs,
      predictElapsed: opts.predictElapsed,
      onProgress: (snap, raw, n) => {
        if (opts.json) console.log(JSON.stringify(snap));
        else console.error((0, import_progress.formatLine)(snap, n));
      }
    });
    if (!opts.json) {
      console.log("result: " + res.result.media_data);
      if (res.result.media_profiles) console.log("profile: " + JSON.stringify(res.result.media_profiles));
    } else {
      console.log(JSON.stringify(res));
    }
    return;
  }
  if (cmd === "upload") {
    const file = pos[1] || opts.inputPath;
    if (!file) {
      console.error("no input file (positional arg or settings.input.path)");
      process.exit(1);
    }
    if (opts.dryRun) return dryRun(opts, settingsPath, { action: "upload", file });
    const r = await (0, import_upload.uploadFile)(file, uploadOptsOf(opts, file));
    console.log(r.url);
    return;
  }
  if (cmd === "delivery") {
    const scenario = pos[1] || opts.scenario || "ai_repair";
    const url = pos[2] || opts.inputUrl;
    if (!url) {
      console.error("no source url");
      process.exit(1);
    }
    const fields = (0, import_delivery.buildDelivery)(scenario, url, deliveryOptsOf(opts));
    if (opts.dryRun) return dryRun(opts, settingsPath, { action: "delivery", fields });
    const r = await (await client()).delivery(fields);
    if (!opts.json) console.error("body: " + JSON.stringify(fields));
    return print(r, opts);
  }
  if (cmd === "hd" || cmd === "hd-file" || cmd === "render") {
    let file = null;
    let url = null;
    if (cmd === "render") {
      const arg = pos[1] || opts.inputPath || opts.inputUrl;
      if (!arg) {
        console.error("no input file or url");
        process.exit(1);
      }
      if (/^https?:\/\//i.test(arg)) url = arg;
      else file = arg;
    } else if (cmd === "hd-file") {
      file = pos[1] || opts.inputPath;
      url = pos[2] || opts.inputUrl;
    } else {
      url = pos[1] || opts.inputUrl;
    }
    const dOpts = deliveryOptsOf(opts);
    if (file && import_node_fs.default.existsSync(file) && (dOpts.scenario === "plain" || dOpts.feature)) {
      const mf = (0, import_media.mediaFields)(file, dOpts.video ? "video" : "photo");
      dOpts.params = Object.assign({}, mf, dOpts.params || {});
    }
    if (opts.dryRun) {
      return dryRun(opts, settingsPath, {
        action: cmd,
        file,
        url,
        fields: (0, import_delivery.buildDelivery)(dOpts.scenario || "ai_repair", url || "<uploaded-url>", dOpts)
      });
    }
    let sourceUrl = url;
    if (file) {
      const up = await (0, import_upload.uploadFile)(file, uploadOptsOf(opts, file));
      sourceUrl = up.url;
      if (!opts.json) console.log("uploaded: " + up.url);
    }
    if (!sourceUrl) {
      console.error("no source url");
      process.exit(1);
    }
    const c = await client();
    const res = await (0, import_hd.processVideo)(c, sourceUrl, Object.assign({}, dOpts, {
      pollMs: opts.pollMs,
      timeoutMs: opts.timeoutMs,
      retries: opts.retries,
      rotateGid: opts.rotateGid,
      onProgress: (p, n) => {
        if (p && p.phase === "gid-renew") {
          if (!opts.gid && p.gid) cacheGid(p.gid);
          if (!opts.json) console.error(`gid: ${p.gid} (renewed after ${p.code})`);
        } else if (p && p.phase === "delivery-retry") {
          if (!opts.json) console.error(`delivery throttled (${p.code}), retry ${p.attempt}, gid=${p.gid}, wait ${p.waitMs}ms`);
        } else if (p && !opts.json) {
          const ec = p.error_code;
          const alg = p.duration && p.duration.alg_process_time;
          console.error(`  poll ${n}: code=${ec} alg=${alg == null ? "-" : alg + "ms"}`);
        }
      }
    }));
    if (!opts.gid && c.gid) cacheGid(c.gid);
    if (opts.json) {
      console.log(JSON.stringify(res));
      return;
    }
    console.log("msg_id: " + res.msgId);
    console.log("result url: " + res.result.media_data);
    if (res.result.media_profiles) console.log("profile: " + JSON.stringify(res.result.media_profiles));
    if (opts.download !== false && opts.out) {
      const bytes = await (0, import_hd.download)(res.result.media_data, opts.out);
      console.log("saved: " + opts.out + " (" + bytes + " bytes)");
    }
    return;
  }
  usage();
  process.exit(1);
}
function print(r, opts) {
  if (opts.json) {
    console.log(r.body);
    return;
  }
  console.error("HTTP " + r.status);
  try {
    console.log(JSON.stringify(JSON.parse(r.body), null, 2));
  } catch {
    console.log(r.body);
  }
}
function dryRun(opts, settingsPath, extra) {
  console.log("# settings: " + settingsPath);
  console.log("# resolved options (settings.json + CLI overrides):");
  console.log(JSON.stringify(opts, null, 2));
  console.log("# payload:");
  console.log(JSON.stringify(extra, null, 2));
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
