'use strict';

// POST /meitu_ai/delivery body builder — port of Wink 3.22.5.
//
// Chain: MenuQualityRepairFragment -> cloud.level.* -> fb1 (AiRepairHelper.kt)
//   -> RealCloudHandler.delivery() -> zhm.n(...) (@POST @FormUrlEncoded).
//
// NOTE the wire `type` is the *polling type* (VideoEditCache.getCloudType()),
// not the CloudType id:
//   1,2,11,12,13,24,54,55,72,73,90,91,111,112,128,129,154,163 -> VIDEO_REPAIR (id 1)
//   22,23 -> AI_REPAIR (id 14);  123,124,246 -> AI_REPAIR_PRO (id 46)
//   212 -> AI_REPAIR_PRO video with ai_repair_algorithm_version == 1
//   (71/104 -> 115)

const OPERATION_TYPE = {
  quality: 1, super: 2, denoise: 3, color: 4, night: 5, frames: 6, shake: 7,
};

// LevelEnum(levelIndex, cloudPollingType) -> quality_ai_params key
const LEVEL_POLLING = new Map([
  ['quality:1:1', 1], ['quality:1:2', 11], ['quality:1:3', 13], ['quality:1:4', 54],
  ['quality:0:1', 2], ['quality:0:2', 12], ['quality:0:3', 24],
  ['super:1:1', 5], ['super:1:2', 5], ['super:1:3', 5],
  ['super:0:1', 6], ['super:0:2', 6], ['super:0:3', 6],
  ['denoise:1:1', 9], ['denoise:1:2', 9], ['denoise:1:3', 9],
  ['denoise:0:1', 10], ['denoise:0:2', 10], ['denoise:0:3', 10],
  ['color:1:1', 14], ['color:0:1', 15],
  ['night:1:1', 19], ['night:1:2', 19], ['night:0:1', 20], ['night:0:2', 20],
  ['frames:1:1', 4],
  ['shake:1:1', null], ['shake:1:2', null], ['shake:1:3', null],
]);

function aiRepairParam(kind, level, video, openDegree) {
  const p = {};
  if (kind === 'quality' && video && level === 3) {
    if (openDegree != null) p.open_degree = openDegree;
  } else if (kind === 'quality' && !video && [1, 2, 3].includes(level)) {
    p.return_ext = 1;
  } else if (kind === 'super') {
    p.sr_mode = level === 1 ? 1 : (level === 2 ? 2 : 3);
  } else if (kind === 'denoise') {
    p.denoise_level = { 1: 'low', 2: 'median', 3: 'high' }[level];
  } else if (kind === 'night') {
    p.denoise_level = { 1: 'low', 2: 'median' }[level];
  }
  return p;
}

/**
 * @param {Array<[string, number]>} ops  e.g. [['quality',1],['denoise',1]]
 * @returns {{quality_ai_params?:string, ext_params:string}} JSON strings
 */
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

/**
 * Build delivery fields for a scenario.
 * @param {'ai_repair'|'pro'|'quality_hd'} scenario
 */
function buildDelivery(scenario, sourceUrl, opts = {}) {
  if (scenario === 'ai_repair') {
    // Default = the app's "HD / dasar" state: only the quality operation is on
    // (level 1 -> polling 1 -> quality_ai_params {"1":{}}). Denoise/super/… are
    // extra operations the user has to enable, exactly like in the app.
    const operations = opts.operations || [['quality', opts.level || 1]];
    const { quality_ai_params, ext_params } = buildOperations(operations,
      { video: opts.video !== false, openDegree: opts.openDegree });
    return {
      type: opts.type || (opts.video === false ? '23' : '22'),
      source_url: sourceUrl,
      media_info: opts.mediaInfo || '{}',
      quality_ai_params,
      ext_params,
      j420_trans: opts.j420Trans == null ? '0' : String(opts.j420Trans),
    };
  }
  if (scenario === 'pro') {
    const { ext_params } = buildOperations([['quality', opts.level || 1]], { video: true, aiRepair: false });
    return {
      type: opts.type || '124',
      source_url: sourceUrl,
      media_info: opts.mediaInfo || '{}',
      ext_params,
      j420_trans: opts.j420Trans == null ? '0' : String(opts.j420Trans),
    };
  }
  // quality_hd: level 1 ("HD/dasar") -> polling type 1 -> CloudType VIDEO_REPAIR
  return {
    type: opts.type || '1',
    source_url: sourceUrl,
    media_info: opts.mediaInfo || '{}',
    open_degree: String(opts.openDegree == null ? 0 : opts.openDegree),
    j420_trans: '0',
  };
}

module.exports = { buildOperations, buildDelivery, OPERATION_TYPE, LEVEL_POLLING };
