var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var api_exports = {};
__export(api_exports, {
  DEFAULT_BASE: () => DEFAULT_BASE,
  SIGN_ID: () => SIGN_ID,
  VesdkClient: () => VesdkClient,
  WEB_CLIENT_ID: () => WEB_CLIENT_ID,
  randomGid: () => randomGid
});
module.exports = __toCommonJS(api_exports);
var import_sig = require("./sig.cjs");
const DEFAULT_BASE = "https://vesdk.meitu.com";
const SIGN_ID = "6363893335161044992";
const WEB_CLIENT_ID = "1189857476";
const UA = "okhttp/4.12.0";
function randomGid() {
  return String(Math.floor(1e9 + Math.random() * 9e9));
}
const COMMON = [
  ["version", "3.22.5"],
  ["vesdk_version", "7.11.4"],
  ["client_language", "zh_CN"],
  ["client_os", "14"],
  ["client_model", "Pixel 6"],
  ["client_network", "wifi"],
  ["client_channel_id", "official"],
  ["invoke_from", "1"]
];
class VesdkClient {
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
  async _request(method, path, params) {
    const signed = (0, import_sig.signedParams)(
      "/" + path.replace(/^\//, ""),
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
    let url = `${this.base}/${path.replace(/^\//, "")}`;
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
  get(path, params) {
    return this._request("GET", path, this._common(params));
  }
  post(path, params) {
    return this._request("POST", path, this._common(params));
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
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_BASE,
  SIGN_ID,
  VesdkClient,
  WEB_CLIENT_ID,
  randomGid
});
