#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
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

// src/sig.js
var import_node_crypto = __toESM(require("crypto"), 1);

// src/secrets.js
var SECRETS = {
  "10000": "secret.reseved.com",
  "10001": "bdaefd747c7d594f",
  "10003": "H23$22#Yu_eyr*67",
  "10004": "secret.mei.com",
  "6125604589678058497": "secret.magic.com",
  "6130246733491559425": "Xqi8Tw5VOGCvEECS",
  "6158562386530950145": "EDGO+8Tw4uQh2vEE",
  "6183167018259251201": "Jqq4bGasEECSlUA4",
  "6184556591283503105": "xBKpNc9UnAsOczDY",
  "6184556612435378177": "F9+mH@VB31Gt4KNw",
  "6184556633574670337": "qsF=+BcElEWFulmW",
  "6184556654793654273": "iyC8GObqVIT3U!X_",
  "6184556675920363521": "Zcms3y@h5cKIh7rI",
  "6184556697063849985": "n9X!il7ZnuyPJGWW",
  "6184556718198947841": "aiU2Y783f2mcUL2g",
  "6184556739355017217": "qA#QH=M+Ns&q+Z&J",
  "6184556760494309377": "aTq3qEh_1ILmsPIt",
  "6184556781637795841": "@RZ&rrU#lKtj2_8@",
  "6184556802768699393": "gWq4aEd6ZwxYTVI6",
  "6184556823912185857": "FgLnOH@EClp+8VMs",
  "6184556845089226753": "MadaAgZqdadQTcTc",
  "6184556866228518913": "5T6d3kMc5mE_6meD",
  "6184556887363616769": "YT1tEj8dtKRnps8y",
  "6184556908494520321": "UjsoUEfk4rf1ZYhN",
  "6184556929629618177": "Qq9C3#XCmFRkdce7",
  "6184556950773104641": "ULt!#SHTeMpmdAWT",
  "6184556971929174017": "xL!+h!+fDCzGTzwN",
  "6184556993089437697": "&4T&5&GGY3ND566W",
  "6184557014207758337": "Rw&AQKSzKXZsA!if",
  "6184557035351244801": "dj7A9=#fy#nZvD7l",
  "6184557056498925569": "xX2mBC_L+N#EJyK2",
  "6184557077625634817": "wJF1+FBxw+z!LWj1",
  "6184557098769121281": "XF1wM7LP#7@xnPO!",
  "6184557119887441921": "&=HUzK1ZYmfMX+Sf",
  "6184557141022539777": "HYfzrZp5@n4j&_Ka",
  "6184557162157637633": "spORPlxHk_Uq1ml=",
  "6184557183317901313": "nxr84F4M_!!rmEge",
  "6184557204469776385": "A+N#F74LdSCE4qNv",
  "6362942797242326017": "_YMVcx*bCkMzT*UN",
  "6362951624180259841": "QubYkUj-sYVTaFK(",
  "6363281321426574337": "xjd5(FhA9zCOkMji",
  "6363614830784044033": "gHVo5(s=gzm9Ckrp",
  "6363615398847994881": "y-WFmpIy*8yo14-9",
  "6363624496687635457": "mRlTlZw4OFrPIp#z",
  "6363624750375918593": "8iycmSdM-hGrDK$c",
  "6363625855969287169": "27Zi!TAUxdN=Dal3",
  "6363625950546648065": "f10M$(XQY5n^^yiU",
  "6363626110869724161": "(Fz8zNb-k1m#H^Or",
  "6363626304780786689": "l^sELXJSXe3VdJIE",
  "6363631750203726849": "i4d)RkK335zt^6w!",
  "6363632769050500097": "=H+3y4w^siN4$UPL",
  "6363632947174202369": "P#etg1SVuI_!oWNO",
  "6363633070973279233": "sT^Ateid--)1n53t",
  "6363633170768354305": "z=*KG^ViwzM6d0r*",
  "6363634439364959233": "Pu)EyL22$xXQb5D6",
  "6363635082787970049": "jT0hi#(sQH6yZHrn",
  "6363636477234666497": "0HDQ1Lnlu#jKa+5w",
  "6363636754583018497": "I^!Y4ga961NzboJM",
  "6363636788221336577": "I$VHgr0Yxt8abws)",
  "6363673573810920449": "-qiizJP#^NBO99Sv",
  "6363696361393249281": "RdqzcK2+*+Aeia7i",
  "6363696446105607169": "W+!kaDEq8BN*plzq",
  "6363696768664361985": "BPwEFXkS0lVl=E1B",
  "6363697181421624321": "oCwjlsf7SXvgkPqq",
  "6363697215700992117": "+9OV4yj0)fM04L1y",
  "6363697308597115905": "(5SwZh-#RpzV_*fS",
  "6363698063436939264": "Bemt*7$GkWES$NFi",
  "6363719663616000115": "1hs13LrMHt8tObAi",
  "6363893334460596224": "--#6ZktLw!4t7ma9",
  "6363893334678700032": "EIC#s+14X0_wcp7p",
  "6363893334716448768": "(UNm6*M9heI*E-qW",
  "6363893335161044992": "Emgp*Euwy+$f8#bT",
  "6363893335257513984": "OpCbWDVVvzoui95M",
  "6363893335676944384": "bAElpVDmhGsO$b*K",
  "6363893335987322880": "a9Q)u!CLjy*t=#IR",
  "6363893336071208960": "5JVL7IgIexNZeTr^",
  "6363893336113152000": "sRZatP-)bTTl^)8g",
  "6363893336192843776": "j_Uyk^fCi2M=l(rH",
  "6363893336230592512": "#zpAPqLePV_x3NX2",
  "6363893336389976064": "+l*Y9BPNhLlw4V!A",
  "6363893336431919104": "1^#QEAkAD1$Hup$i",
  "6363893339527315456": "Bhi-DF^^e*ucgA5E",
  "6363893339699281920": "2-n(rXHJJ55LUFr+",
  "6363893339737030656": "Os-W=1XWzAl!^6yG",
  "6363893339787362304": "_tW^*!5AabfCiN96",
  "6363893340039020544": "NpdDiRa6yTA!MN#6",
  "6363893340080963584": "l_WEQsLT##132Qj-",
  "6363893340357787648": "BLEa9K$jg_E#GogQ",
  "6363893311003183725": ")MV2EH6oX)8d,M)[",
  "6363893315176894981": "Ky{lnS1eqxwYL_}m",
  "6363893318123140331": "2SNu[)R&),@u5:pG",
  "6363893318263265086": "ET[bm[o_ZhT(yk*4",
  "6363893326072836916": "ohOoSF[x(ARx(8J_",
  "6363893327593270558": "1C7R5Ek?v#BDPvQg",
  "6363893331975814614": ",_1tTOa.&sw&wz*c",
  "6363893338113685680": "RxeSGNtasp{.CU7U",
  "6363893339437622653": "@O@BkQpVrkyu53{5",
  "6363893340177118074": "YHWiJjl}RY!q7!Bs",
  "6363893346422089118": "&O)WSjs,OS]71Ze*",
  "6363893352369626776": "P,,eG}Q5z*1CW.;q",
  "6363893352738529983": "1_f9k#/_6byS7n(1",
  "6363893360026489497": "B:q/U}SKQuZ[O)EW",
  "6363893364200306032": "t:)F}zmNFZf(ZiOM",
  "6363893367191401406": "0[nEa@?Bbz#YKy\\'V",
  "6363893383200833622": "!w:;l?_!mJ[k(qz4",
  "6363893384842099741": ".asRKZ&O.:FQn8TW",
  "6363893396408922164": "L(T-MltnsRDn0L5B",
  "6363893398743280789": "*4:_j.SIfdSO74@:"
};
var SIG_VERSION = "1.2";
function secretFor(clientId) {
  return Object.prototype.hasOwnProperty.call(SECRETS, String(clientId)) ? SECRETS[String(clientId)] : "";
}

// src/sig.js
function md5NibbleSwapHex(buf) {
  const d = import_node_crypto.default.createHash("md5").update(buf).digest();
  let out = "";
  for (const b of d) {
    out += (b & 15).toString(16) + (b >> 4).toString(16);
  }
  return out;
}
function pathOf(urlPath) {
  let p = urlPath || "";
  if (p.startsWith("/v")) {
    const i = p.indexOf("/", 2);
    p = i !== -1 ? p.slice(i + 1) : p;
  } else if (p.startsWith("/")) {
    p = p.slice(1);
  }
  return p;
}
function sign(path3, values, clientId, tsMs) {
  const ts = tsMs == null ? Date.now() : tsMs;
  const parts = [Buffer.from(path3, "utf8")];
  for (const v of values.map(String).slice().sort()) {
    parts.push(Buffer.from(v, "utf8"));
  }
  parts.push(Buffer.from(secretFor(clientId), "utf8"));
  parts.push(Buffer.from(String(ts), "ascii"));
  const sig = md5NibbleSwapHex(Buffer.concat(parts));
  return { sig, sigTime: String(ts), sigVersion: SIG_VERSION };
}
function signedParams(urlPath, params, clientId, opts = {}) {
  const values = params.map(([, v]) => String(v));
  if (opts.token) values.unshift(opts.token);
  const { sig, sigTime, sigVersion } = sign(pathOf(urlPath), values, clientId, opts.tsMs);
  return params.concat([["sig", sig], ["sigTime", sigTime], ["sigVersion", sigVersion]]);
}

// src/api.js
var DEFAULT_BASE = "https://vesdk.meitu.com";
var SIGN_ID = "6363893335161044992";
var WEB_CLIENT_ID = "1189857476";
var UA = "okhttp/4.12.0";
function randomGid() {
  return String(Math.floor(1e9 + Math.random() * 9e9));
}
var COMMON = [
  ["version", "3.22.5"],
  ["vesdk_version", "7.11.4"],
  ["client_language", "zh_CN"],
  ["client_os", "14"],
  ["client_model", "Pixel 6"],
  ["client_network", "wifi"],
  ["client_channel_id", "official"],
  ["invoke_from", "1"]
];
var VesdkClient = class {
  constructor(opts = {}) {
    this.base = opts.base || DEFAULT_BASE;
    this.clientId = opts.clientId || WEB_CLIENT_ID;
    this.signId = opts.signId || SIGN_ID;
    this.token = opts.token || null;
    this.gid = opts.gid ? String(opts.gid) : randomGid();
    this.timeout = opts.timeout || 3e4;
  }
  setGid(gid) {
    this.gid = String(gid);
    return this;
  }
  // A Map dedupes keys so a caller param can override a default; the server's
  // signature check breaks on duplicate query parameters.
  _common(extra) {
    const m = /* @__PURE__ */ new Map();
    m.set("client_id", this.clientId);
    for (const [k, v] of COMMON) m.set(k, v);
    if (this.gid) m.set("gid", this.gid);
    m.set("client_timestamp", String(Date.now()));
    for (const [k, v] of extra || []) m.set(k, v);
    return [...m.entries()];
  }
  async _request(method, path3, params) {
    const signed = signedParams(
      "/" + path3.replace(/^\//, ""),
      params,
      this.signId,
      this.token ? { token: this.token } : {}
    );
    const qs = new URLSearchParams(signed).toString();
    const headers = {
      "User-Agent": UA,
      "MT-User-Agent": `mtxx-3.22.5-Pixel 6-android-14 VESDK/7.11.4 ${UA}`,
      "Accept": "application/json"
    };
    if (this.token) headers["Access-Token"] = this.token;
    let url = `${this.base}/${path3.replace(/^\//, "")}`;
    let init = { method, headers };
    if (method === "GET") {
      url += "?" + qs;
    } else {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      init.body = qs;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeout);
    init.signal = ctrl.signal;
    try {
      const res = await fetch(url, init);
      const text = await res.text();
      return { status: res.status, body: text };
    } finally {
      clearTimeout(timer);
    }
  }
  get(path3, params) {
    return this._request("GET", path3, this._common(params));
  }
  post(path3, params) {
    return this._request("POST", path3, this._common(params));
  }
  // Endpoints used here; see docs/05-api-reference.md for the Retrofit declarations.
  qualityInit() {
    return this.get("/meitu_ai/quality_init", []);
  }
  funcList() {
    return this.get("/subscribe/func_list", []);
  }
  onlineSwitch() {
    return this.get("/common/online_switch", []);
  }
  cloudPopupText(aiType) {
    return this.get("/meitu_ai/cloud_popup_text", [["ai_type", String(aiType)]]);
  }
  funcLimitBatchQuery(funcTypes, abCodes = "[]") {
    return this.post("/subscribe/func_limit_batch_query", [["func_types", funcTypes], ["client_ab_codes", abCodes]]);
  }
  query(msgId, invokeFrom = 1) {
    return this.get("/meitu_ai/query", [["msg_id", msgId], ["invoke_from", String(invokeFrom)]]);
  }
  // Poll many tasks at once; `msgIds` is comma separated.
  queryBatch(msgIds) {
    return this.post("/meitu_ai/query_batch", [["msg_ids", [].concat(msgIds).join(",")]]);
  }
  // Cloud task history/queue. `taskType` is the RequestCloudTaskListType value.
  taskList({ taskType = 0, taskTypes = "", cursor = "", withTaskGroup, switchValue } = {}) {
    const p = [["task_type", String(taskType)], ["task_types", taskTypes], ["cursor", cursor]];
    if (withTaskGroup != null) p.push(["with_task_group", String(withTaskGroup)]);
    if (switchValue != null) p.push(["extra_task_list_types_switch", String(switchValue)]);
    return this.get("/meitu_ai/task_list", p);
  }
  // Field semantics: docs/06-delivery.md.
  delivery(fields) {
    return this.post("/meitu_ai/delivery", Object.entries(fields).filter(([, v]) => v != null));
  }
};

// src/features.js
var FEATURES = {
  "quality-hd": {
    type: "2",
    media: "photo",
    title: "Quality HD",
    module: "\u753B\u8D28\u4FEE\u590D / \u9AD8\u6E05",
    note: "2x photo upscale; 1024x1536 becomes 2048x3072",
    aliases: ["hd-photo", "upscale"]
  },
  "super-res": {
    type: "6",
    media: "photo",
    title: "Super resolution (photo)",
    module: "\u5206\u8FA8\u7387\u4FEE\u590D / AI \u8D85\u6E05",
    params: { sr_mode: "1" },
    gears: { "1080p": "1", "2k": "2", "4k": "3", "8k": "4" },
    note: "sr_mode picks the output size: 1080p, 2K, 4K or 8K long edge",
    aliases: ["super", "sr", "upscale-sr"]
  },
  "portrait-enhance": {
    type: "10",
    media: "photo",
    title: "Portrait enhance",
    module: "\u753B\u8D28\u4FEE\u590D / \u4EBA\u50CF\u589E\u5F3A",
    aliases: ["portrait"]
  },
  "color-enhance": {
    type: "11",
    media: "photo",
    title: "Color boost",
    module: "\u8272\u5F69\u589E\u5F3A",
    note: "returns a one-frame MP4 (H.264, 25 fps)",
    aliases: ["color-boost", "vivid"]
  },
  "color-unify": {
    type: "12",
    media: "photo",
    title: "Color unify",
    module: "\u8272\u8C03\u7EDF\u4E00",
    note: "upscales to about 3.3x while matching tone",
    aliases: ["white-balance", "tone-unify"]
  },
  "night-enhance": {
    type: "14",
    media: "photo",
    title: "Night enhance (medium)",
    module: "\u591C\u666F\u63D0\u5347 / \u4E2D\u6863",
    aliases: ["night"]
  },
  denoise: {
    type: "8",
    media: "photo",
    title: "Denoise (low)",
    module: "\u566A\u70B9\u6D88\u9664 / \u4F4E\u6863",
    aliases: ["noise"]
  },
  "text-erase": {
    type: "15",
    media: "photo",
    title: "Text erase",
    module: "\u53BB\u6C34\u5370 / \u6587\u5B57\u6D88\u9664",
    aliases: ["subtitle-erase", "remove-text"]
  },
  "concert-restore": {
    type: "73",
    media: "photo",
    title: "Concert restore",
    module: "\u753B\u8D28\u4FEE\u590D / \u6F14\u5531\u4F1A\u4FEE\u590D"
  },
  "face-hd": {
    type: "90",
    media: "photo",
    title: "Face HD",
    module: "AI\u7F8E\u5BB9 / \u9762\u90E8\u8D85\u6E05",
    note: "returns a short MP4 on a photo input",
    aliases: ["face-super-res"]
  },
  "head-wrap": {
    type: "91",
    media: "photo",
    title: "Head wrap",
    module: "\u7CBE\u81F4\u4E94\u5B98 / \u5934\u5305\u8138"
  },
  "cinematic-photo": {
    type: "126",
    media: "photo",
    title: "Cinematic restore (photo)",
    module: "\u753B\u8D28\u4FEE\u590D / \u5F71\u89C6\u7EA7-\u56FE\u7247"
  },
  "de-gray": {
    type: "124",
    media: "photo",
    title: "De-gray color adjust",
    module: "\u8C03\u8272 / \u53BB\u7070",
    note: "2x photo upscale"
  },
  "old-photo-restore": {
    type: "174",
    media: "photo",
    title: "Old photo restore",
    module: "\u8001\u7167\u7247 / \u8001\u7167\u7247\u4FEE\u590D",
    aliases: ["old-photo", "restore-old", "de-scratch"]
  },
  "night-enhance-video": {
    type: "13",
    media: "video",
    title: "Night enhance (high)",
    module: "\u591C\u666F\u63D0\u5347 / \u9AD8\u6863",
    aliases: ["night-video"]
  },
  "super-res-video": {
    type: "4",
    media: "video",
    title: "Super resolution 1080P (video)",
    module: "\u5206\u8FA8\u7387\u4FEE\u590D / 1080P",
    params: { sr_mode: "1" },
    gears: { "1080p": "1" },
    aliases: ["super-video"]
  },
  "frame-interpolation": {
    type: "3",
    media: "video",
    title: "Frame interpolation",
    module: "\u89C6\u9891\u8865\u5E27",
    aliases: ["frames", "interpolate"]
  },
  "color-enhance-video": {
    type: "9",
    media: "video",
    title: "Color boost (video)",
    module: "\u8272\u5F69\u589E\u5F3A",
    aliases: ["color-boost-video"]
  },
  "watermark-erase": {
    type: "5",
    media: "video",
    title: "Watermark erase",
    module: "\u53BB\u6C34\u5370 / \u4E00\u952E\u53BB\u5370",
    aliases: ["remove-watermark"]
  },
  "expand-video": {
    type: "36",
    media: "video",
    title: "AI expand (video)",
    module: "AI\u6269\u89C6\u9891",
    aliases: ["outpaint-video", "ai-expand"]
  },
  cutout: {
    type: "44",
    media: "video",
    title: "Video cutout",
    module: "\u89C6\u9891\u62A0\u50CF / \u81EA\u52A8\u62A0\u50CF",
    aliases: ["matting", "bg-remove"]
  }
};
var ALIASES = {};
for (const [key, f] of Object.entries(FEATURES)) {
  for (const a of f.aliases || []) ALIASES[a] = key;
}
function resolveFeature(name, opts = {}) {
  const key = ALIASES[name] || name;
  const f = FEATURES[key];
  if (!f) throw new Error(`unknown feature "${name}" (known: ${Object.keys(FEATURES).join(", ")})`);
  const params = Object.assign({}, f.params || {});
  if (opts.gear) {
    if (!f.gears) throw new Error(`feature "${key}" has no gears (${opts.gear})`);
    const v = f.gears[opts.gear];
    if (v == null) throw new Error(`unknown gear "${opts.gear}" for "${key}" (${Object.keys(f.gears).join(" | ")})`);
    params.sr_mode = v;
  }
  Object.assign(params, opts.params || {});
  return {
    key,
    type: String(f.type),
    video: f.media === "video",
    media: f.media,
    title: f.title,
    params
  };
}
function applyFeature(opts = {}) {
  if (!opts.feature) return opts;
  const f = resolveFeature(opts.feature, { gear: opts.gear, params: opts.params });
  return Object.assign({}, opts, {
    scenario: "plain",
    type: String(f.type),
    video: f.media === "video",
    params: f.params
  });
}
function featureList() {
  return Object.keys(FEATURES).map((key) => ({ key, ...FEATURES[key] }));
}

// src/delivery.js
var OPERATION_TYPE = {
  quality: 1,
  super: 2,
  denoise: 3,
  color: 4,
  night: 5,
  frames: 6,
  shake: 7
};
var LEVEL_POLLING = /* @__PURE__ */ new Map([
  ["quality:1:1", 1],
  ["quality:1:2", 11],
  ["quality:1:3", 13],
  ["quality:1:4", 54],
  ["quality:0:1", 2],
  ["quality:0:2", 12],
  ["quality:0:3", 24],
  ["super:1:1", 5],
  ["super:1:2", 5],
  ["super:1:3", 5],
  ["super:0:1", 6],
  ["super:0:2", 6],
  ["super:0:3", 6],
  ["denoise:1:1", 9],
  ["denoise:1:2", 9],
  ["denoise:1:3", 9],
  ["denoise:0:1", 10],
  ["denoise:0:2", 10],
  ["denoise:0:3", 10],
  ["color:1:1", 14],
  ["color:0:1", 15],
  ["night:1:1", 19],
  ["night:1:2", 19],
  ["night:0:1", 20],
  ["night:0:2", 20],
  ["frames:1:1", 4],
  ["shake:1:1", null],
  ["shake:1:2", null],
  ["shake:1:3", null]
]);
function aiRepairParam(kind, level, video, openDegree) {
  const p = {};
  if (kind === "quality" && video && level === 3) {
    if (openDegree != null) p.open_degree = openDegree;
  } else if (kind === "quality" && !video && [1, 2, 3].includes(level)) {
    p.return_ext = 1;
  } else if (kind === "super") {
    p.sr_mode = level === 1 ? 1 : level === 2 ? 2 : 3;
  } else if (kind === "denoise") {
    p.denoise_level = { 1: "low", 2: "median", 3: "high" }[level];
  } else if (kind === "night") {
    p.denoise_level = { 1: "low", 2: "median" }[level];
  }
  return p;
}
function buildOperations(ops, { video = true, openDegree = null, aiRepair = true } = {}) {
  const operationList = [];
  const params = {};
  for (const [kind, level] of ops) {
    operationList.push({ type: OPERATION_TYPE[kind], level });
    const key = LEVEL_POLLING.get(`${kind}:${video ? 1 : 0}:${level}`);
    if (key != null) params[String(key)] = aiRepairParam(kind, level, video, openDegree);
  }
  const out = { ext_params: JSON.stringify({ operationList }) };
  if (aiRepair) out.quality_ai_params = JSON.stringify(params);
  return out;
}
function buildDelivery(scenario, sourceUrl, opts = {}) {
  if (opts.feature) {
    opts = applyFeature(opts);
    scenario = opts.scenario;
  }
  if (scenario === "ai_repair") {
    const operations = opts.operations || [["quality", opts.level || 1]];
    const { quality_ai_params, ext_params } = buildOperations(
      operations,
      { video: opts.video !== false, openDegree: opts.openDegree }
    );
    return {
      type: opts.type || (opts.video === false ? "23" : "22"),
      source_url: sourceUrl,
      media_info: opts.mediaInfo || "{}",
      quality_ai_params,
      ext_params,
      j420_trans: opts.j420Trans == null ? "0" : String(opts.j420Trans)
    };
  }
  if (scenario === "pro") {
    const { ext_params } = buildOperations([["quality", opts.level || 1]], { video: true, aiRepair: false });
    return {
      type: opts.type || "124",
      source_url: sourceUrl,
      media_info: opts.mediaInfo || "{}",
      ext_params,
      j420_trans: opts.j420Trans == null ? "0" : String(opts.j420Trans)
    };
  }
  if (scenario === "plain") {
    if (!opts.type) throw new Error('scenario "plain" needs opts.type (the polling type)');
    const fields = {
      type: String(opts.type),
      source_url: sourceUrl,
      media_info: opts.mediaInfo || "{}",
      j420_trans: opts.j420Trans == null ? "0" : String(opts.j420Trans)
    };
    for (const [k, v] of Object.entries(opts.params || {})) if (v != null) fields[k] = String(v);
    return fields;
  }
  return {
    type: opts.type || "1",
    source_url: sourceUrl,
    media_info: opts.mediaInfo || "{}",
    open_degree: String(opts.openDegree == null ? 0 : opts.openDegree),
    j420_trans: "0"
  };
}

// src/gid.js
var import_node_crypto2 = __toESM(require("crypto"), 1);
var APP_KEY_HEX = "844506C7C008CF1B";
var RSA_KEY_B64 = "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCIG21isWaUasAwETI38MyRC6mSW4iibBzBD08Pco3Kz/4f+bP39zLT7NACtVtQ3C1L20g99r2OStlcPrzWs76GnjR6ypsMNh8SxWI4w72IEuyF4yoaQKHYNmiQDApM8IlkPIdEN8NptVLNkKk5XyVj/cP/KCzRy0Ig4qbak5VFgQIDAQAB";
var APP_KEY_TEST_HEX = "9D035E4CECA879DB";
var RSA_KEY_TEST_B64 = "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCc3UgZUuqsHpZQ4uburoqlemeDmgwowXdaAhBvmn0UhTfA+bwP4HnCuCgx6FOVDHroq0oyKShNX3/aspk+6tUQXQMG4EN0KGI1gG5TZCPTnup7Xt43jnjYDWAu2SpYcrcxmCm/4/PMcPB+9Rj7uc/4DSStHBbEqV4OnWmmEHscXQIDAQAB";
var APP_KEY = Buffer.from(APP_KEY_HEX, "hex");
var APP_KEY_TEST = Buffer.from(APP_KEY_TEST_HEX, "hex");
var RSA_PUB = import_node_crypto2.default.createPublicKey({
  key: Buffer.from(RSA_KEY_B64, "base64"),
  format: "der",
  type: "spki"
});
var RSA_PUB_TEST = import_node_crypto2.default.createPublicKey({
  key: Buffer.from(RSA_KEY_TEST_B64, "base64"),
  format: "der",
  type: "spki"
});
var ET_VERSION = 1;
var SDK_VERSION = "7.12.11";
function randomHex(n) {
  return import_node_crypto2.default.randomBytes(n).toString("hex");
}
function uuid() {
  return import_node_crypto2.default.randomUUID();
}
function frameHeader(ver, appKey, ts, md5, aesKey, rsaBlob) {
  const b = Buffer.alloc(2 + appKey.length + 8 + md5.length + aesKey.length + rsaBlob.length);
  let o = 0;
  b.writeUInt16BE(ver, o);
  o += 2;
  appKey.copy(b, o);
  o += appKey.length;
  b.writeBigUInt64BE(BigInt(ts), o);
  o += 8;
  md5.copy(b, o);
  o += md5.length;
  aesKey.copy(b, o);
  o += aesKey.length;
  rsaBlob.copy(b, o);
  return b;
}
function buildRequest(deviceInfo, opts = {}) {
  const aesKey = Buffer.from(randomHex(16), "hex");
  const aesIv = Buffer.from(randomHex(16), "hex");
  const json = Buffer.from(JSON.stringify(deviceInfo), "utf8");
  const cipher = import_node_crypto2.default.createCipheriv("aes-128-cbc", aesKey, aesIv);
  const aesBody = Buffer.concat([cipher.update(json), cipher.final()]);
  const ts = Date.now();
  const bodyForSign = Buffer.concat([Buffer.alloc(8), aesBody]);
  bodyForSign.writeBigUInt64BE(BigInt(ts), 0);
  const md5 = import_node_crypto2.default.createHash("md5").update(bodyForSign).digest();
  const rsaBlob = import_node_crypto2.default.publicEncrypt(
    { key: opts.test ? RSA_PUB_TEST : RSA_PUB, padding: import_node_crypto2.default.constants.RSA_PKCS1_PADDING },
    aesKey
  );
  const hdr = frameHeader(ET_VERSION, opts.test ? APP_KEY_TEST : APP_KEY, ts, md5, aesIv, rsaBlob);
  const total = 7 + hdr.length + aesBody.length;
  const head = Buffer.alloc(7);
  head.writeUInt8(4, 0);
  head.writeInt32BE(total, 1);
  head.writeInt16BE(hdr.length, 5);
  return { body: Buffer.concat([head, hdr, aesBody]), aesKey, aesIv };
}
function parseResponse(buf, aesKey, aesIv) {
  if (!buf || buf.length < 8) return { state: -1, raw: buf };
  const total = buf.readInt32BE(0);
  const s = buf.readInt16BE(4);
  const state = buf.readInt16BE(6);
  if (state !== 1 && state !== 2) return { state, raw: buf };
  let off = 8;
  const sig = buf.subarray(off, off + (s - 2));
  off += s - 2;
  const body = buf.subarray(off, off + (total - s - 6));
  let json = null;
  try {
    const d = import_node_crypto2.default.createDecipheriv("aes-128-cbc", aesKey, aesIv);
    json = JSON.parse(Buffer.concat([d.update(body), d.final()]).toString("utf8"));
  } catch (e) {
    json = { _decryptError: String(e), _len: body.length };
  }
  return { state, sig: sig.length, raw: buf, json };
}
function deviceRecord({ model = "Pixel 6", gUuid = null, deviceInitTime = "0" } = {}) {
  return {
    imei: "",
    iccid: "",
    android_id: randomHex(8),
    mac_addr: "",
    advertising_id: "",
    g_uuid: gUuid || guuid(),
    vaid: "",
    oaid: "",
    aaid: "",
    model,
    deviceInitTime
  };
}
function guuid() {
  const u = uuid();
  let c = 4294967295;
  for (const ch of Buffer.from(("tatstm01" + u).toLowerCase(), "utf8")) {
    c ^= ch;
    for (let i = 0; i < 8; i++) c = c >>> 1 ^ 3988292384 & -(c & 1);
  }
  return "a0" + ((c ^ 4294967295) >>> 0).toString(16) + "-" + u;
}
function deviceInfoBlock({ model = "Pixel 6", brand = "Google", osVersion = "14", abis = "arm64-v8a" } = {}) {
  return {
    device_model: model,
    brand,
    os_type: "Android",
    os_version: osVersion,
    carrier: "",
    network: "wifi",
    cpu_processor: "",
    cpu_abis: `[${abis}]`
  };
}
function deviceInfoJson(opts = {}) {
  return {
    gid: opts.gid || "",
    sdk_version: SDK_VERSION,
    // The app sends every key with an empty value, not an empty object.
    old_info: opts.oldInfo || emptyRecord(opts.oldModel || ""),
    current_info: deviceRecord(opts),
    device_info: deviceInfoBlock(opts),
    android_update_count: opts.androidUpdateCount == null ? "" : opts.androidUpdateCount
  };
}
function emptyRecord(model = "") {
  return {
    imei: "",
    iccid: "",
    android_id: "",
    mac_addr: "",
    advertising_id: "",
    g_uuid: "",
    vaid: "",
    oaid: "",
    aaid: "",
    model,
    deviceInitTime: ""
  };
}
function refreshGidPayload(opts = {}) {
  const payload = deviceInfoJson(opts);
  payload.p_ver = 1;
  payload.old_token = opts.oldToken || "";
  return payload;
}
var HOSTS = [
  "https://gondar.meitustat.com",
  "https://gm.meiba.com",
  "https://gm.meitubase.com"
];
async function mintGid(opts = {}) {
  for (const r of await refreshGid(opts)) {
    if (r.json && r.json.gid) {
      const info = r.json.tokenInfo || {};
      return { gid: String(r.json.gid), token: info.token || null, expires: info.expires || null };
    }
  }
  return null;
}
async function refreshGid(opts = {}) {
  return post(refreshGidPayload(opts), "/refresh_gid", opts);
}
async function post(json, path3, opts = {}) {
  const { body, aesKey, aesIv } = buildRequest(json, opts);
  const hosts = opts.hosts || HOSTS;
  const results = [];
  for (const h of hosts) {
    const url = h.replace(/\/$/, "") + path3;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        // k7h.b() builds the POST with this media type
        body
      });
      const buf = Buffer.from(await res.arrayBuffer());
      const parsed = parseResponse(buf, aesKey, aesIv);
      results.push({ url, status: res.status, ...parsed });
      if (parsed.state === 1 || parsed.state === 2) break;
    } catch (e) {
      results.push({ url, error: String(e) });
    }
  }
  return results;
}

// src/cli.js
var import_node_fs5 = __toESM(require("fs"), 1);
var import_node_os = __toESM(require("os"), 1);
var import_node_path2 = __toESM(require("path"), 1);

// src/hd.js
var import_node_fs = __toESM(require("fs"), 1);
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var PENDING = /* @__PURE__ */ new Set([0, 29901]);
var RETRY_DELAYS_MS = [
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1e3,
  1200,
  1500,
  2e3,
  3e3,
  5e3,
  8e3,
  12e3,
  2e4,
  3e4
];
async function deliverWithRetry(client, fields, opts = {}) {
  const max = opts.retries == null ? RETRY_DELAYS_MS.length : opts.retries;
  let last = null;
  let renewed = false;
  let paced = 0;
  for (let attempt = 0; ; attempt++) {
    const d = await client.delivery(fields);
    let dj;
    try {
      dj = JSON.parse(d.body);
    } catch {
      dj = { meta: { code: -1, error: String(d.body).slice(0, 200) } };
    }
    const code = dj.meta && dj.meta.code;
    if (d.status === 200 && code === 0) return dj;
    last = dj.meta || dj;
    if (code === 1999) {
      if (!renewed && opts.renewGid !== false) {
        renewed = true;
        const minted = await mintGid();
        if (minted) client.setGid(minted.gid);
        else if (opts.rotateGid !== false) client.setGid(randomGid());
        if (opts.onProgress) opts.onProgress({ phase: "gid-renew", code, gid: client.gid });
        continue;
      }
      if (paced < max) {
        const base = RETRY_DELAYS_MS[Math.min(paced, RETRY_DELAYS_MS.length - 1)];
        const wait = Math.round(base * (0.85 + Math.random() * 0.3));
        if (opts.rotateGid !== false) client.setGid(randomGid());
        paced++;
        if (opts.onProgress) opts.onProgress({ phase: "delivery-retry", attempt: paced, code, waitMs: wait, gid: client.gid });
        await sleep(wait);
        continue;
      }
    }
    const hint = code === 1999 ? " (throttled: try later, or --gid <another number>)" : "";
    const err = new Error(`delivery failed: HTTP ${d.status} ${last && last.error || ""}${hint}`);
    err.response = dj;
    throw err;
  }
}
async function processVideo(client, sourceUrl, opts = {}) {
  const scenario = opts.scenario || "ai_repair";
  const fields = opts.fields || buildDelivery(scenario, sourceUrl, opts);
  const dj = await deliverWithRetry(client, fields, opts);
  const msgId = dj.response.msg_id;
  const pollMs = opts.pollMs || 5e3;
  const deadline = Date.now() + (opts.timeoutMs || 9e5);
  let n = 0;
  while (Date.now() < deadline) {
    await sleep(pollMs);
    n++;
    const q = await client.query(msgId);
    const qj = JSON.parse(q.body);
    const r = qj.response || {};
    if (opts.onProgress) opts.onProgress(r, n);
    if (r.media_info_list && r.media_info_list.length && r.error_code === 0) {
      return { msgId, fields, result: r.media_info_list[0], raw: r };
    }
    if (r.error_code && !PENDING.has(r.error_code)) {
      const err = new Error(`task failed: ${r.error_code} ${r.error_msg || ""}`);
      err.response = r;
      throw err;
    }
  }
  throw new Error("timeout waiting for result");
}
async function download(url, outPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("download failed: HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  import_node_fs.default.writeFileSync(outPath, buf);
  return buf.length;
}

// src/progress.js
var STAGES = [
  ["run_hd_success", "hd"],
  ["run_sr_success", "sr"],
  ["run_denoise_success", "denoise"],
  ["run_lowlight_success", "lowlight"],
  ["run_hd_plus_success", "hd_plus"],
  ["run_enhance_success", "enhance"],
  ["run_slomo_success", "slomo"]
];
var DONE = (r) => !!(r && r.media_info_list && r.media_info_list.length && r.error_code === 0);
function snapshot(response, predictElapsed) {
  const r = response || {};
  const biz = r.biz_performance_data || {};
  const dur = r.duration || {};
  const param = r.parameter || {};
  const predict = biz.predict_elapsed || predictElapsed || 0;
  const remaining = biz.remaining_elapsed == null ? null : biz.remaining_elapsed;
  let percent = null;
  if (predict > 0 && remaining != null) {
    percent = Math.max(0, Math.min(100, Math.round((1 - remaining / predict) * 100)));
  }
  const elapsedMs = dur.alg_process_time ? dur.alg_process_time + (dur.waiting_time || 0) : null;
  const stages = STAGES.filter(([key]) => param[key] === true).map(([, label]) => label);
  let state;
  if (r.error_code === 0 && !DONE(r)) state = "running";
  else if (DONE(r)) state = "done";
  else if (r.error_code === 29901) state = "queued";
  else if (r.error_code) state = "failed";
  else state = "unknown";
  return { state, percent, remainingMs: remaining, elapsedMs, predictMs: predict || null, stages, done: DONE(r) };
}
function formatLine(snap, n) {
  const parts = [`poll ${n}`];
  parts.push(snap.state);
  if (snap.percent != null) parts.push(`${snap.percent}%`);
  if (snap.predictMs) {
    parts.push(`eta ${Math.round(snap.predictMs / 1e3)}s`);
  }
  if (snap.remainingMs) parts.push(`left ${Math.round(snap.remainingMs / 1e3)}s`);
  if (snap.elapsedMs) parts.push(`alg ${Math.round(snap.elapsedMs / 1e3)}s`);
  if (snap.stages.length) parts.push(`stages ${snap.stages.join("+")}`);
  return parts.join(" ");
}
async function watch(client, msgId, opts = {}) {
  const pollMs = opts.pollMs || 5e3;
  const deadline = Date.now() + (opts.timeoutMs || 9e5);
  const snapshots = [];
  let n = 0;
  while (Date.now() < deadline) {
    await sleep(pollMs);
    n++;
    const q = await client.query(msgId);
    let body;
    try {
      body = JSON.parse(q.body);
    } catch {
      continue;
    }
    const r = body.response || {};
    const snap = snapshot(r, opts.predictElapsed);
    snapshots.push(snap);
    if (opts.onProgress) opts.onProgress(snap, r, n);
    if (snap.done) {
      return { msgId, result: r.media_info_list[0], raw: r, snapshots };
    }
    if (r.error_code && r.error_code !== 29901 && r.error_code !== 0) {
      const err = new Error(`task failed: ${r.error_code} ${r.error_msg || ""}`);
      err.response = r;
      throw err;
    }
  }
  throw new Error("timeout waiting for result");
}

// src/upload.js
var import_node_crypto3 = __toESM(require("crypto"), 1);
var import_node_fs2 = __toESM(require("fs"), 1);
var STRATEGY_HOSTS = [
  "https://strategy.app.meitudata.com/",
  "https://strategy-secondary.app.meituyun.com/"
];
var UPLOAD_SIGN_ID = "6184556760494309377";
var MODULE = "vesdk";
var VIDEO_TYPE = "vesdk-wink-video";
var PHOTO_TYPE = "vesdk-wink-photo";
var VIDEO_EXT = /^.*\.(mp4|mov|m4v|webm|mkv|avi|flv|3gp|3g2|ts|mts|m2ts|wmv|gif)$/i;
var PHOTO_EXT = /^.*\.(jpg|jpeg|png|webp|bmp|heic|heif|tif|tiff|avif)$/i;
function isPhotoFile(file) {
  return !!file && PHOTO_EXT.test(String(file));
}
function isVideoFile(file) {
  return !!file && VIDEO_EXT.test(String(file));
}
function defaultUploadType(file, video) {
  if (video === false) return PHOTO_TYPE;
  if (video === true && !isPhotoFile(file)) return VIDEO_TYPE;
  if (isPhotoFile(file)) return PHOTO_TYPE;
  if (isVideoFile(file)) return VIDEO_TYPE;
  return VIDEO_TYPE;
}
function defaultSuffix(file, type) {
  const m = file && String(file).match(/\.([A-Za-z0-9]+)$/);
  if (m) return m[1].toLowerCase();
  return type === PHOTO_TYPE ? "jpg" : "mp4";
}
function guessMime(file) {
  return /^.*\.(jpg|jpeg)$/i.test(String(file)) ? "image/jpeg" : /^.*\.png$/i.test(String(file)) ? "image/png" : /^.*\.webp$/i.test(String(file)) ? "image/webp" : /^.*\.(mov)$/i.test(String(file)) ? "video/quicktime" : /^.*\.(webm)$/i.test(String(file)) ? "video/webm" : /^.*\.(mp4|m4v)$/i.test(String(file)) ? "video/mp4" : "application/octet-stream";
}
function multipart(fields, fileField, filename, mime, data) {
  const boundary = "----wink" + import_node_crypto3.default.randomBytes(12).toString("hex");
  const parts = [];
  for (const [k, v] of Object.entries(fields)) {
    parts.push(Buffer.from(
      `--${boundary}\r
Content-Disposition: form-data; name="${k}"\r
\r
${v}\r
`
    ));
  }
  parts.push(Buffer.from(
    `--${boundary}\r
Content-Disposition: form-data; name="${fileField}"; filename="${filename}"\r
Content-Type: ${mime}\r
\r
`
  ));
  parts.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
  parts.push(Buffer.from(`\r
--${boundary}--\r
`));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}
async function requestPolicy(opts = {}) {
  const type = opts.type || VIDEO_TYPE;
  const file = opts.filename;
  const params = [
    ["app", MODULE],
    ["type", type],
    ["count", "1"],
    ["version", "1.2.0.9"],
    ["app_version", opts.appVersion || "3.22.5"],
    ["support_s3_upload", "true"],
    ["suffix", opts.suffix == null ? defaultSuffix(file, type) : opts.suffix],
    ["platform", "android"]
  ];
  const values = params.map(([, v]) => String(v));
  if (opts.accessToken) values.push(opts.accessToken);
  const { sig, sigTime, sigVersion } = sign("upload/policy", values, UPLOAD_SIGN_ID);
  const qs = new URLSearchParams(params.concat([["sig", sig], ["sigTime", sigTime], ["sigVersion", sigVersion]])).toString();
  const hosts = opts.host ? [opts.host] : STRATEGY_HOSTS;
  let lastErr;
  for (const h of hosts) {
    try {
      const res = await fetch(h + "upload/policy?" + qs, { headers: { "User-Agent": "okhttp/4.12.0" } });
      const text = await res.text();
      const json = JSON.parse(text);
      if (Array.isArray(json) && json[0]) return json[0];
      lastErr = new Error("upload/policy: " + text);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("upload/policy failed");
}
async function uploadBuffer(data, opts = {}) {
  const policy = await requestPolicy(opts);
  const order = policy.order || ["qiniu"];
  const results = [];
  if (order.includes("qiniu") && policy.qiniu && opts.useOss !== true) {
    const qi = policy.qiniu;
    const { body, contentType } = multipart(
      { token: qi.token, key: qi.key },
      "file",
      opts.filename || "video.mp4",
      opts.mime || guessMime(opts.filename),
      data
    );
    const res = await fetch((qi.url || "https://up-qagw.meitudata.com") + "/", {
      method: "POST",
      headers: { "Content-Type": contentType, "User-Agent": "okhttp/4.12.0" },
      body
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
    if (json.url) return { url: json.url, storage: "qiniu", policy, response: json };
    results.push({ storage: "qiniu", status: res.status, response: json });
    throw new Error("qiniu upload failed: " + JSON.stringify(json).slice(0, 300));
  }
  const oss = policy.oss;
  if (oss && oss.credentials) {
    const date = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const dateShort = date.slice(0, 8);
    const host = (oss.url || "https://upload.meitudata.com").replace(/^https?:\/\//, "");
    const key = oss.key;
    const contentMd5 = import_node_crypto3.default.createHash("md5").update(data).digest("base64");
    const scope = `${dateShort}/${oss.region}/oss/aliyun_v4_request`;
    const canonicalHeaders = `content-md5:${contentMd5}
host:${host}
x-oss-date:${date}
x-oss-security-token:${oss.credentials.session_token}
`;
    const signedHeaders = "content-md5;host;x-oss-date;x-oss-security-token";
    const canonicalRequest = [
      "PUT",
      "/" + key,
      "",
      canonicalHeaders,
      signedHeaders,
      import_node_crypto3.default.createHash("sha256").update(data).digest("hex")
    ].join("\n");
    const stringToSign = [
      "OSS4-HMAC-SHA256",
      date,
      scope,
      import_node_crypto3.default.createHash("sha256").update(canonicalRequest).digest("hex")
    ].join("\n");
    const hmac = (k, s) => import_node_crypto3.default.createHmac("sha256", k).update(s).digest();
    const signingKey = hmac(hmac(hmac(hmac("aliyun_v4" + oss.credentials.secret_key, dateShort), oss.region), "oss"), "aliyun_v4_request");
    const signature = import_node_crypto3.default.createHmac("sha256", signingKey).update(stringToSign).digest("hex");
    const authorization = `OSS4-HMAC-SHA256 Credential=${oss.credentials.access_key}/${scope}, Signature=${signature}`;
    const res = await fetch(`https://${host}/${key}`, {
      method: "PUT",
      headers: {
        "Content-MD5": contentMd5,
        "x-oss-date": date,
        "x-oss-security-token": oss.credentials.session_token,
        "x-oss-content-sha256": "UNSIGNED-PAYLOAD",
        "Authorization": authorization
      },
      body: data
    });
    const text = await res.text();
    results.push({ storage: "oss", status: res.status, response: text.slice(0, 300) });
    if (res.ok) return { url: oss.access_url || `https://${host}/${key}`, storage: "oss", policy, response: text };
    throw new Error("oss upload failed: HTTP " + res.status + " " + text.slice(0, 300));
  }
  throw new Error("no upload provider available: " + JSON.stringify(order));
}
async function uploadFile(path3, opts = {}) {
  return uploadBuffer(import_node_fs2.default.readFileSync(path3), opts);
}

// src/media.js
var import_node_fs3 = __toESM(require("fs"), 1);
function jpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 255 || buf[1] !== 216) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 255) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 216 || marker === 1 || marker >= 208 && marker <= 215) {
      i += 2;
      continue;
    }
    const len = buf.readUInt16BE(i + 2);
    const isSof = marker >= 192 && marker <= 207 && marker !== 196 && marker !== 200 && marker !== 204;
    if (isSof) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    if (marker === 218 || marker === 217) break;
    i += 2 + len;
  }
  return null;
}
function pngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 2303741511) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
function readBoxHeader(buf, pos, end) {
  if (pos + 8 > end) return null;
  let size = buf.readUInt32BE(pos);
  const type = buf.toString("ascii", pos + 4, pos + 8);
  let header = 8;
  if (size === 1) {
    if (pos + 16 > end) return null;
    size = Number(buf.readBigUInt64BE(pos + 8));
    header = 16;
  } else if (size === 0) {
    size = end - pos;
  }
  if (size < header || pos + size > end) return null;
  return { type, start: pos, size, header, end: pos + size };
}
var CONTAINERS = /* @__PURE__ */ new Set(["moov", "trak", "mdia", "minf", "stbl", "edts", "dinf", "udta"]);
function parseMp4(buf) {
  const root = readBoxHeader(buf, 0, Math.min(buf.length, 1 << 30));
  if (!root || root.type !== "ftyp") return null;
  let info = { timescale: 0, duration: 0, tracks: [], video: null };
  function walk(start, end) {
    let pos = start;
    while (pos + 8 <= end) {
      const b = readBoxHeader(buf, pos, end);
      if (!b) break;
      const body = b.start + b.header;
      const view = buf.subarray(0, b.end);
      if (b.type === "mvhd") {
        const v = view[body];
        if (v === 1) {
          info.timescale = view.readUInt32BE(body + 20);
          info.duration = Number(view.readBigUInt64BE(body + 24));
        } else {
          info.timescale = view.readUInt32BE(body + 12);
          info.duration = view.readUInt32BE(body + 16);
        }
      } else if (b.type === "tkhd") {
        const v = view[body];
        const off = v === 1 ? 88 : 76;
        const width = view.readUInt32BE(body + off) / 65536;
        const height = view.readUInt32BE(body + off + 4) / 65536;
        info.tracks.push({ width: Math.round(width), height: Math.round(height) });
      } else if (b.type === "hdlr") {
        const handler = view.toString("ascii", body + 8, body + 12);
        const tr = info.tracks[info.tracks.length - 1];
        if (tr) tr.handler = handler;
      } else if (b.type === "mdhd") {
        const v = view[body];
        const ts = v === 1 ? view.readUInt32BE(body + 20) : view.readUInt32BE(body + 12);
        const tr = info.tracks[info.tracks.length - 1];
        if (tr) tr.timescale = ts;
      } else if (b.type === "stts") {
        const entries = view.readUInt32BE(body + 4);
        if (entries > 0) {
          const delta = view.readUInt32BE(body + 12);
          const tr = info.tracks[info.tracks.length - 1];
          if (tr && delta > 0) tr.delta = delta;
        }
      } else if (b.type === "stsz") {
        const count = view.readUInt32BE(body + 8);
        const tr = info.tracks[info.tracks.length - 1];
        if (tr) tr.frames = count;
      }
      if (CONTAINERS.has(b.type)) walk(body, b.end);
      pos = b.end;
    }
  }
  walk(root.end, buf.length);
  const video = info.tracks.find((t) => t.handler === "vide");
  if (!video) return null;
  const durationMs = info.timescale > 0 ? Math.round(info.duration / info.timescale * 1e3) : 0;
  let fps = 0;
  if (video.timescale > 0 && video.delta > 0) fps = video.timescale / video.delta;
  else if (video.frames > 0 && durationMs > 0) fps = video.frames / (durationMs / 1e3);
  return {
    width: video.width,
    height: video.height,
    duration: durationMs,
    fps: Math.round(fps * 1e3) / 1e3,
    frames: video.frames || 0
  };
}
function inspectMedia(file) {
  const buf = import_node_fs3.default.readFileSync(file);
  const sized = jpegSize(buf) || pngSize(buf);
  if (sized) {
    return {
      kind: "photo",
      mime: jpegSize(buf) ? "image/jpeg" : "image/png",
      width: sized.width,
      height: sized.height,
      size: buf.length
    };
  }
  const mp4 = parseMp4(buf);
  if (mp4) {
    return {
      kind: "video",
      mime: "video/mp4",
      width: mp4.width,
      height: mp4.height,
      size: buf.length,
      duration: mp4.duration,
      fps: mp4.fps,
      frames: mp4.frames,
      orientation_tag: 0
    };
  }
  return { kind: null, width: 0, height: 0, size: buf.length };
}
function mediaFields(file, kind) {
  const m = inspectMedia(file);
  const fields = { width: String(m.width), height: String(m.height), size: String(m.size) };
  if (m.kind === "video" || kind === "video") {
    fields.duration = String(m.duration || 0);
    fields.fps = String(m.fps || 0);
    fields.frames = String(m.frames || 0);
    fields.orientation_tag = String(m.orientation_tag || 0);
  }
  return fields;
}

// src/settings.js
var settings_exports = {};
__export(settings_exports, {
  DEFAULT_PATH: () => DEFAULT_PATH,
  FEATURES: () => FEATURES,
  LEVEL_RANGE: () => LEVEL_RANGE,
  OPERATION_KINDS: () => OPERATION_KINDS,
  SCENARIOS: () => SCENARIOS,
  UPLOAD_PROVIDERS: () => UPLOAD_PROVIDERS,
  UPLOAD_TYPES: () => UPLOAD_TYPES,
  loadSettings: () => loadSettings,
  normalizeOptions: () => normalizeOptions,
  parseJsonc: () => parseJsonc,
  parseParams: () => parseParams,
  stripComments: () => stripComments,
  toOpts: () => toOpts,
  validate: () => validate
});
var import_node_fs4 = __toESM(require("fs"), 1);
var import_node_path = __toESM(require("path"), 1);
var import_node_url = require("url");
var import_meta = {};
var HERE = (() => {
  if (typeof __dirname === "string") return __dirname;
  try {
    return import_node_path.default.dirname((0, import_node_url.fileURLToPath)(import_meta.url));
  } catch {
    return process.cwd();
  }
})();
var DEFAULT_PATH = import_node_path.default.resolve(HERE, "..", "settings.json");
function stripComments(src) {
  let out = "";
  let i = 0;
  let inStr = false;
  let inLineComment = false;
  let inBlockComment = false;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (inLineComment) {
      if (c === "\n") {
        inLineComment = false;
        out += c;
      }
      i++;
      continue;
    }
    if (inBlockComment) {
      if (c === "*" && n === "/") {
        inBlockComment = false;
        i += 2;
        continue;
      }
      i++;
      continue;
    }
    if (inStr) {
      out += c;
      if (c === "\\") {
        out += n || "";
        i += 2;
        continue;
      }
      if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') {
      inStr = true;
      out += c;
      i++;
      continue;
    }
    if (c === "/" && n === "/") {
      inLineComment = true;
      i += 2;
      continue;
    }
    if (c === "/" && n === "*") {
      inBlockComment = true;
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}
function parseJsonc(src) {
  return JSON.parse(stripComments(src).replace(/,(\s*[}\]])/g, "$1"));
}
function loadSettings(file) {
  const p = file || DEFAULT_PATH;
  if (!import_node_fs4.default.existsSync(p)) return { settings: {}, path: p, found: false };
  const raw = import_node_fs4.default.readFileSync(p, "utf8");
  return { settings: parseJsonc(raw), path: p, found: true };
}
var OPERATION_KINDS = ["quality", "super", "denoise", "color", "night", "frames", "shake"];
var LEVEL_RANGE = {
  quality: [1, 4],
  super: [1, 3],
  denoise: [1, 3],
  color: [1, 1],
  night: [1, 2],
  frames: [1, 1],
  shake: [1, 3]
};
var SCENARIOS = ["ai_repair", "pro", "quality_hd", "plain"];
var UPLOAD_TYPES = ["vesdk-wink-video", "vesdk-wink-photo", "vesdk-video", "vesdk-photo"];
var UPLOAD_PROVIDERS = ["qiniu", "oss"];
function parseParams(value) {
  if (value == null || value === "") return void 0;
  if (typeof value === "object" && !Array.isArray(value)) {
    const out2 = {};
    for (const [k, v] of Object.entries(value)) if (v != null) out2[k] = String(v);
    return out2;
  }
  const out = {};
  const items = Array.isArray(value) ? value : String(value).split(",");
  for (const item of items) {
    if (Array.isArray(item)) {
      if (item[0] != null) out[String(item[0]).trim()] = String(item[1] == null ? "" : item[1]);
      continue;
    }
    const raw = String(item);
    const sep = raw.search(/[:=]/);
    if (sep < 0) continue;
    out[raw.slice(0, sep).trim()] = raw.slice(sep + 1).trim();
  }
  return out;
}
function validate(settings) {
  const errors = [];
  if (settings.scenario != null && !SCENARIOS.includes(settings.scenario)) {
    errors.push(`scenario must be one of ${SCENARIOS.join(" | ")}`);
  }
  if (settings.feature != null && String(settings.feature) !== "") {
    try {
      resolveFeature(String(settings.feature), { gear: settings.gear || void 0 });
    } catch (e) {
      errors.push(e.message);
    }
  }
  if (settings.operations != null) {
    if (!Array.isArray(settings.operations)) errors.push("operations must be an array");
    else {
      for (const op of settings.operations) {
        const kind = Array.isArray(op) ? op[0] : op && op.kind;
        const level = Array.isArray(op) ? op[1] : op && op.level;
        if (!OPERATION_KINDS.includes(kind)) {
          errors.push(`operations[].kind must be one of ${OPERATION_KINDS.join(" | ")} (got ${JSON.stringify(kind)})`);
          continue;
        }
        const [lo, hi] = LEVEL_RANGE[kind];
        const lvl = level == null ? 1 : Number(level);
        if (!Number.isInteger(lvl) || lvl < lo || lvl > hi) {
          errors.push(`operations[].level for "${kind}" must be ${lo}..${hi} (got ${JSON.stringify(level)})`);
        }
      }
    }
  }
  if (settings.video != null && typeof settings.video !== "boolean") errors.push("video must be true or false");
  if (settings.open_degree != null && (!Number.isInteger(settings.open_degree) || settings.open_degree < 0 || settings.open_degree > 100)) {
    errors.push("open_degree must be null or 0..100");
  }
  if (settings.upload) {
    if (settings.upload.type && !UPLOAD_TYPES.includes(settings.upload.type)) {
      errors.push(`upload.type must be empty or one of ${UPLOAD_TYPES.join(" | ")}`);
    }
    if (settings.upload.provider && !UPLOAD_PROVIDERS.includes(settings.upload.provider)) {
      errors.push(`upload.provider must be one of ${UPLOAD_PROVIDERS.join(" | ")}`);
    }
  }
  for (const k of ["poll_ms", "timeout_ms", "retries", "j420_trans"]) {
    if (settings[k] != null && !Number.isInteger(Number(settings[k]))) errors.push(`${k} must be an integer`);
  }
  if (settings.gid != null && String(settings.gid) !== "" && !/^\d+$/.test(String(settings.gid))) {
    errors.push(`gid must be a numeric string (got ${JSON.stringify(settings.gid)}) - the server rejects non-numeric ids`);
  }
  return errors;
}
function toOpts(settings) {
  const s = settings || {};
  const up = s.upload || {};
  const opts = {};
  if (s.scenario != null) opts.scenario = s.scenario;
  if (s.feature != null && String(s.feature) !== "") opts.feature = String(s.feature);
  if (s.gear != null && String(s.gear) !== "") opts.gear = String(s.gear);
  if (s.params != null) opts.params = parseParams(s.params);
  if (s.video != null) opts.video = s.video;
  if (Array.isArray(s.operations)) {
    opts.operations = s.operations.map((o) => Array.isArray(o) ? [String(o[0]), Number(o[1] == null ? 1 : o[1])] : [o.kind, Number(o.level == null ? 1 : o.level)]);
  }
  if (s.open_degree != null) opts.openDegree = Number(s.open_degree);
  if (s.type != null) opts.type = String(s.type);
  if (s.media_info != null) opts.mediaInfo = s.media_info;
  if (s.j420_trans != null) opts.j420Trans = String(s.j420_trans);
  if (s.client_id != null) opts.clientId = String(s.client_id);
  if (s.sign_id != null) opts.signId = String(s.sign_id);
  if (s.token != null) opts.token = s.token;
  if (s.gid != null) opts.gid = String(s.gid);
  if (s.gid_auto_rotate != null) opts.rotateGid = s.gid_auto_rotate !== false;
  if (s.poll_ms != null) opts.pollMs = Number(s.poll_ms);
  if (s.timeout_ms != null) opts.timeoutMs = Number(s.timeout_ms);
  if (s.retries != null) opts.retries = Number(s.retries);
  if (up.type) opts.uploadType = up.type;
  if (up.provider != null) opts.uploadProvider = up.provider;
  if (up.app_version != null) opts.appVersion = up.app_version;
  if (up.filename) opts.uploadFilename = up.filename;
  if (up.mime) opts.uploadMime = up.mime;
  if (s.input && s.input.path) opts.inputPath = s.input.path;
  if (s.input && s.input.url) opts.inputUrl = s.input.url;
  if (s.output) {
    if (s.output.download != null) opts.download = s.output.download !== false;
    if (s.output.file) opts.out = s.output.file;
  }
  return opts;
}
var PASSTHROUGH = [
  "base",
  "clientId",
  "signId",
  "token",
  "gid",
  "timeout",
  "scenario",
  "video",
  "level",
  "openDegree",
  "type",
  "mediaInfo",
  "j420Trans",
  "uploadType",
  "uploadProvider",
  "appVersion",
  "uploadFilename",
  "uploadMime",
  "pollMs",
  "timeoutMs",
  "retries",
  "rotateGid",
  "inputPath",
  "inputUrl",
  "download",
  "out",
  "predictElapsed",
  "feature",
  "gear",
  "fields",
  "onProgress",
  "useOss",
  "skipUpload"
];
function normalizeOptions(options = {}) {
  const src = options || {};
  const out = toOpts(src);
  for (const k of PASSTHROUGH) if (src[k] !== void 0) out[k] = src[k];
  if (src.params !== void 0) out.params = parseParams(src.params);
  return out;
}

// src/cli.js
var { loadSettings: loadSettings2, toOpts: toOpts2, validate: validate2 } = settings_exports;
var kindOf = (t) => /photo/i.test(String(t)) ? "photo" : "video";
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
    else if (a === "--params") cli.params = Object.assign({}, cli.params || {}, parseParams(val()));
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
  const loaded = loadSettings2(cli.settingsPath);
  const settings = loaded.settings || {};
  const errors = validate2(settings);
  if (errors.length) {
    console.error(`settings error (${loaded.path}):`);
    for (const e of errors) console.error("  - " + e);
    process.exit(2);
  }
  if (cli.level != null && !cli.operations) cli.operations = [["quality", cli.level]];
  const opts = applyFeature(Object.assign({}, toOpts2(settings), cli));
  return { opts, settingsPath: loaded.path, settings };
}
var GID_CACHE = import_node_path2.default.join(import_node_os.default.homedir(), ".wink-hd", "gid");
function cachedGid() {
  try {
    return import_node_fs5.default.readFileSync(GID_CACHE, "utf8").trim() || null;
  } catch {
    return null;
  }
}
function cacheGid(gid) {
  try {
    import_node_fs5.default.mkdirSync(import_node_path2.default.dirname(GID_CACHE), { recursive: true });
    import_node_fs5.default.writeFileSync(GID_CACHE, gid + "\n", { mode: 384 });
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
    const minted = await mintGid();
    if (minted) {
      gid = minted.gid;
      source = "registered just now";
      cacheGid(gid);
    } else if (!opts.json) {
      console.error("gid: registration failed, falling back to a random id");
    }
  }
  if (gid && !opts.json) console.error(`gid: ${gid} (${source})`);
  return new VesdkClient({
    gid,
    token: opts.token,
    signId: opts.signId,
    clientId: opts.clientId
  });
}
function uploadOptsOf(opts, file) {
  const filename = opts.uploadFilename || (file ? file.split("/").pop() : void 0);
  const want = defaultUploadType(file || filename, opts.video);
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
    console.log(JSON.stringify(sign(pos[1], pos.slice(2), opts.signId || "6363893335161044992"), null, 2));
    return;
  }
  if (cmd === "settings") {
    console.log("settings file: " + settingsPath);
    console.log(JSON.stringify(opts, null, 2));
    return;
  }
  if (cmd === "features") {
    const list = featureList();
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
      console.log(JSON.stringify(snapshot(body.response, opts.predictElapsed), null, 2));
      return;
    }
    const res = await watch(await client(), msgId, {
      pollMs: opts.pollMs,
      timeoutMs: opts.timeoutMs,
      predictElapsed: opts.predictElapsed,
      onProgress: (snap, raw, n) => {
        if (opts.json) console.log(JSON.stringify(snap));
        else console.error(formatLine(snap, n));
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
    const r = await uploadFile(file, uploadOptsOf(opts, file));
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
    const fields = buildDelivery(scenario, url, deliveryOptsOf(opts));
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
    if (file && import_node_fs5.default.existsSync(file) && (dOpts.scenario === "plain" || dOpts.feature)) {
      const mf = mediaFields(file, dOpts.video ? "video" : "photo");
      dOpts.params = Object.assign({}, mf, dOpts.params || {});
    }
    if (opts.dryRun) {
      return dryRun(opts, settingsPath, {
        action: cmd,
        file,
        url,
        fields: buildDelivery(dOpts.scenario || "ai_repair", url || "<uploaded-url>", dOpts)
      });
    }
    let sourceUrl = url;
    if (file) {
      const up = await uploadFile(file, uploadOptsOf(opts, file));
      sourceUrl = up.url;
      if (!opts.json) console.log("uploaded: " + up.url);
    }
    if (!sourceUrl) {
      console.error("no source url");
      process.exit(1);
    }
    const res = await processVideo(await client(), sourceUrl, Object.assign({}, dOpts, {
      pollMs: opts.pollMs,
      timeoutMs: opts.timeoutMs,
      retries: opts.retries,
      rotateGid: opts.rotateGid,
      onProgress: opts.json ? null : (p, n) => {
        if (p && p.phase === "delivery-retry") {
          console.error(`delivery throttled (${p.code}), retry ${p.attempt}, gid=${p.gid}, wait ${p.waitMs}ms`);
        } else if (p) {
          const ec = p.error_code;
          const alg = p.duration && p.duration.alg_process_time;
          console.error(`  poll ${n}: code=${ec} alg=${alg == null ? "-" : alg + "ms"}`);
        }
      }
    }));
    if (opts.json) {
      console.log(JSON.stringify(res));
      return;
    }
    console.log("msg_id: " + res.msgId);
    console.log("result url: " + res.result.media_data);
    if (res.result.media_profiles) console.log("profile: " + JSON.stringify(res.result.media_profiles));
    if (opts.download !== false && opts.out) {
      const bytes = await download(res.result.media_data, opts.out);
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
