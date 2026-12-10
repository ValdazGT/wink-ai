// wink-hd — type declarations.

/** A parsed { status, body } response, `json` is the parsed body when possible. */
export interface HttpResponse<T = any> {
  status: number;
  body: string;
  json: T;
}

export interface Sig {
  sig: string;
  sigTime: string;
  sigVersion: string;
}

export type OperationKind = 'quality' | 'super' | 'denoise' | 'color' | 'night' | 'frames' | 'shake';
export type Scenario = 'ai_repair' | 'pro' | 'quality_hd';
export type UploadType = 'vesdk-wink-video' | 'vesdk-wink-photo' | 'vesdk-video' | 'vesdk-photo';
export type UploadProvider = 'qiniu' | 'oss';

export interface Operation {
  kind: OperationKind;
  level?: number;
}

/** any option accepted by the CLI/settings, plus VesdkClient options. */
export interface WinkOptions {
  base?: string;
  clientId?: string;
  signId?: string;
  token?: string | null;
  gid?: string;
  timeout?: number;

  scenario?: Scenario;
  video?: boolean;
  operations?: Array<Operation | [string, number]>;
  level?: number;
  openDegree?: number | null;
  type?: string | number | null;
  mediaInfo?: string;
  j420Trans?: number | string;

  uploadType?: UploadType;
  uploadProvider?: UploadProvider;
  appVersion?: string;
  uploadFilename?: string;
  uploadMime?: string;

  pollMs?: number;
  timeoutMs?: number;
  retries?: number;
  rotateGid?: boolean;

  inputPath?: string;
  inputUrl?: string;
  download?: boolean;
  out?: string | null;

  /** load ./settings.json (or a given path) before applying the rest. */
  settings?: boolean | string;
}

export interface UploadResult {
  url: string;
  storage: 'qiniu' | 'oss';
  policy: any;
  response: any;
}

export interface ProcessResult {
  msgId: string;
  fields: Record<string, string>;
  result: { media_data: string; media_profiles?: Record<string, any>; [k: string]: any };
  raw: any;
  upload?: UploadResult;
  saved?: string;
  bytes?: number;
}

export interface VESDKResult {
  sig: string;
  sigTime: string;
  sigVersion: string;
}

export class WinkHD {
  constructor(opts?: WinkOptions);
  readonly client: any;

  get gid(): string;
  setGid(gid: string): this;

  sign(path: string, values: string[], tsMs?: number): VESDKResult;
  static sign(path: string, values: string[], clientId: string, tsMs?: number): VESDKResult;
  static secretFor(clientId: string): string;

  qualityInit(): Promise<HttpResponse>;
  funcList(): Promise<HttpResponse>;
  onlineSwitch(): Promise<HttpResponse>;
  query(msgId: string): Promise<HttpResponse>;

  delivery(fields: Record<string, unknown>): Promise<HttpResponse>;
  buildDelivery(sourceUrl: string, opts?: WinkOptions): Record<string, string>;

  upload(path: string, opts?: WinkOptions): Promise<UploadResult>;
  uploadBuffer(data: Buffer | Uint8Array, opts?: WinkOptions): Promise<UploadResult>;
  requestPolicy(opts?: WinkOptions): Promise<any>;

  process(sourceUrl: string, opts?: WinkOptions): Promise<ProcessResult>;
  /** process + optional download */
  hd(sourceUrl: string, opts?: WinkOptions): Promise<ProcessResult>;
  /** upload a local file then process it (+ optional download) */
  hdFile(path: string, opts?: WinkOptions): Promise<ProcessResult>;
  download(url: string, outPath: string): Promise<number>;
  progress(msgId: string, opts?: WinkOptions): Promise<ProcessResult>;
  static snapshot(response: any, predictElapsed?: number): ProgressSnapshot;
}

export interface ProgressSnapshot {
  state: 'queued' | 'running' | 'done' | 'failed' | 'unknown';
  percent: number | null;
  remainingMs: number | null;
  elapsedMs: number | null;
  predictMs?: number | null;
  stages: string[];
  done: boolean;
}

export function watch(client: any, msgId: string, opts?: WinkOptions & { predictElapsed?: number }): Promise<ProcessResult>;
export function snapshot(response: any, predictElapsed?: number): ProgressSnapshot;
export function formatLine(snap: ProgressSnapshot, n: number): string;
export function progressSnapshot(response: any, predictElapsed?: number): ProgressSnapshot;
export function formatProgress(snap: ProgressSnapshot, n: number): string;
export const STAGES: Array<[string, string]>;
export function deliverWithRetry(client: any, fields: Record<string, string>, opts?: WinkOptions): Promise<any>;
export function sleep(ms: number): Promise<void>;

export function create(opts?: WinkOptions): WinkHD;

export function sign(path: string, values: string[], clientId: string, tsMs?: number): VESDKResult;
export function signedParams(urlPath: string, params: Array<[string, string]>, clientId: string,
  opts?: { token?: string; tsMs?: number }): Array<[string, string]>;
export function pathOf(urlPath: string): string;
export function md5NibbleSwapHex(input: string): string;
export function secretFor(clientId: string): string;
export const SECRETS: Record<string, string>;
export const SIG_VERSION: string;

export function buildDelivery(scenario: Scenario, sourceUrl: string, opts?: WinkOptions): Record<string, string>;
export function buildOperations(ops: Array<[string, number]>, opts?: object): { quality_ai_params?: string; ext_params: string };

export function requestPolicy(opts?: WinkOptions & { suffix?: string }): Promise<any>;
export function uploadFile(path: string, opts?: WinkOptions): Promise<UploadResult>;
export function uploadBuffer(data: Buffer | Uint8Array, opts?: WinkOptions): Promise<UploadResult>;
export function defaultUploadType(file: string | undefined, video?: boolean): UploadType;
export function defaultSuffix(file: string | undefined, type: UploadType): string;
export function guessMime(file: string | undefined): string;
export function isPhotoFile(file: string): boolean;
export function isVideoFile(file: string): boolean;

export function processVideo(client: any, sourceUrl: string, opts?: WinkOptions): Promise<ProcessResult>;
export function download(url: string, outPath: string): Promise<number>;
export function randomGid(): string;

export function loadSettings(file?: string): { settings: any; path: string; found: boolean };
export function toOpts(settings: any): WinkOptions;
export function validateSettings(settings: any): string[];
export function parseJsonc(src: string): any;
export function stripComments(src: string): string;

export const LEVEL_POLLING: Map<string, number | null>;
export const OPERATION_TYPE: Record<string, number>;
export const VesdkClient: any;
export const DEFAULT_BASE: string;
export const SIGN_ID: string;
export const WEB_CLIENT_ID: string;
export const VIDEO_TYPE: UploadType;
export const PHOTO_TYPE: UploadType;
export const MODULE: string;
export const UPLOAD_SIGN_ID: string;
export const DEFAULT_SETTINGS_PATH: string;
export const OPERATION_KINDS: OperationKind[];
export const SCENARIOS: Scenario[];
export const UPLOAD_TYPES: UploadType[];
export const UPLOAD_PROVIDERS: UploadProvider[];

declare const _default: Record<string, any>;
export default _default;
