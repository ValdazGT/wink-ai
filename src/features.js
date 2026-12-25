// Named render features. Each entry is one delivery wire type that completed a
// full upload → deliver → poll → download run from this client, together with the
// media kind and extra form fields it needs. Catalog entries still missing input
// (masks, style params, material bundles) are listed in docs/18 instead.

const FEATURES = {
  'quality-hd': {
    type: '2',
    media: 'photo',
    title: 'Quality HD',
    module: '画质修复 / 高清',
    note: '2x photo upscale; 1024x1536 becomes 2048x3072',
    aliases: ['hd-photo', 'photo-hd', 'upscale'],
  },
  'super-res': {
    type: '6',
    media: 'photo',
    title: 'Super resolution (photo)',
    module: '分辨率修复 / AI 超清',
    params: { sr_mode: '1' },
    gears: { '1080p': '1', '2k': '2', '4k': '3', '8k': '4' },
    note: 'sr_mode picks the output size: 1080p, 2K, 4K or 8K long edge',
    aliases: ['super', 'sr', 'upscale-sr'],
  },
  'portrait-enhance': {
    type: '24',
    media: 'photo',
    title: 'Portrait enhance',
    module: '画质修复 / 人像增强',
    note: 'photo route; 720x720 -> 2880x2880 JPEG in test',
    aliases: ['portrait'],
  },
  'color-enhance': {
    type: '15',
    media: 'photo',
    title: 'Color boost',
    module: '色彩增强',
    note: 'returns JPEG (mtimageenhancev2_async); type 11 is a video route',
    aliases: ['color-boost', 'vivid'],
  },
  'color-unify': {
    type: '211',
    media: 'photo',
    title: 'Color unify',
    module: '色调统一',
    note: 'needs a reference/base image (type 211 answers 请上传基准图 without one)',
    aliases: ['white-balance', 'tone-unify'],
  },
  'night-enhance': {
    type: '20',
    media: 'photo',
    title: 'Night enhance (medium)',
    module: '夜景提升 / 中档',
    note: 'returns JPEG (mtlowlightimage_async); type 14 is video color enhance',
    aliases: ['night'],
  },
  denoise: {
    type: '10',
    media: 'photo',
    title: 'Denoise (low)',
    module: '噪点消除 / 低档',
    note: 'returns JPEG (mtimagedenoise_async); type 8 is a video route',
    aliases: ['noise'],
  },
  'denoise-video': {
    type: '9',
    media: 'video',
    title: 'Denoise (video)',
    module: '噪点消除 / 低档',
    note: 'returns MP4 (videodenoise_async)',
    aliases: ['noise-video', 'video-denoise'],
  },
  'text-erase': {
    type: '99',
    media: 'photo',
    title: 'AI text eraser',
    module: 'AI消除 / 文字',
    note: 'auto-removes text overlays from photos (verified removes CC overlay)',
    aliases: ['remove-text', 'text-eraser', 'subtitle-erase', 'erase-text'],
  },
  'watermark-erase': {
    type: '95',
    media: 'photo',
    title: 'AI watermark eraser',
    module: 'AI消除 / 水印',
    note: 'auto-removes watermarks from photos (verified removes CC overlay)',
    aliases: ['remove-watermark', 'watermark-eraser'],
  },
  'watermark-erase-video': {
    type: '94',
    media: 'video',
    title: 'AI watermark eraser (video)',
    module: 'AI消除 / 水印',
    note: 'AI_ELIMINATE watermark video route; type 5 is super-res video',
    aliases: ['remove-watermark-video', 'watermark-eraser-video', 'watermark-video'],
  },
  'concert-restore': {
    type: '128',
    media: 'photo',
    title: 'Concert restore',
    module: '画质修复 / 演唱会修复',
    note: 'Quality Enhancer Scenario - Concert; 720x720 -> 2048x2048 JPEG',
    aliases: ['concert'],
  },
  'game-repair': {
    type: '91',
    media: 'photo',
    title: 'Game repair',
    module: '画质修复 / 游戏修复',
    note: 'Quality Enhancer Scenario - Game; 720x720 -> 2160x2160 JPEG',
    aliases: ['game', 'game-photo'],
  },
  'anime-repair': {
    type: '111',
    media: 'photo',
    title: 'Anime repair',
    module: '画质修复 / 动漫修复(图片)',
    note: 'Quality Enhancer Scenario - Animation; returns PNG (2880x2880 in test)',
    aliases: ['anime', 'animation', 'anime-photo'],
  },
  'product-repair': {
    type: '72',
    media: 'photo',
    title: 'Product photo repair',
    module: '画质修复 / 商品图修复',
    note: 'Quality Enhancer Scenario - Product; 720x720 -> 2560x2560 JPEG',
    aliases: ['product', 'product-photo'],
  },
  'text-chart-repair': {
    type: '73',
    media: 'photo',
    title: 'Text and chart repair',
    module: '画质修复 / 图表文字修复',
    note: 'Quality Enhancer Scenario - Text; 720x720 -> 2880x2880 JPEG',
    aliases: ['chart-text', 'text-repair', 'text-chart'],
  },
  'face-hd': {
    type: '137',
    media: 'photo',
    title: 'Face HD',
    module: 'AI美容 / 面部超清',
    note: 'returns JPEG; type 90 is a video route (MP4)',
    aliases: ['face-super-res'],
  },
  'head-wrap': {
    type: '91',
    media: 'photo',
    title: 'Head wrap',
    module: '精致五官 / 头包脸',
  },
  'cinematic-photo': {
    type: '126',
    media: 'photo',
    title: 'Cinematic restore (photo)',
    module: '画质修复 / 影视级-图片',
  },
  'high-blur-restore': {
    type: '125',
    media: 'photo',
    title: 'High blur repair (photo)',
    module: '画质修复 / 高糊修复(图片)',
    note: 'restores very blurry photos; ~2.8x output (720 -> 2048)',
    aliases: ['blur-photo', 'photo-blur', 'high-blur'],
  },
  'de-gray': {
    type: '124',
    media: 'photo',
    title: 'De-gray color adjust',
    module: '调色 / 去灰',
    note: '2x photo upscale',
  },
  'ai-uhd': {
    type: '55',
    media: 'photo',
    title: 'AI UHD (photo)',
    module: '画质修复 / AI超清-图片',
    params: { classical: '1' },
    note: '2x upscale; the app calls this Quality Enhancer - AI UHD',
    aliases: ['uhd-ai', 'uhd-photo'],
  },
  'ai-uhd-video': {
    type: '54',
    media: 'video',
    title: 'AI UHD (video)',
    module: '画质修复 / AI超清-视频',
    params: { classical: '1' },
    note: '~3x upscale; guest imports are capped at 2 s by the server',
    aliases: ['uhd-video', 'video-uhd'],
  },
  'anime-repair-video': {
    type: '112',
    media: 'video',
    title: 'Anime repair (video)',
    module: '画质修复 / 动漫修复(视频)',
    note: 'Quality Enhancer Scenario - Animation; 480x480 -> 2160x2160 MP4',
    aliases: ['anime-video', 'animation-video'],
  },
  'concert-restore-video': {
    type: '129',
    media: 'video',
    title: 'Concert restore (video)',
    module: '画质修复 / 演唱会修复(视频)',
    note: 'Quality Enhancer Scenario - Concert; 480x480 -> 1440x1440 MP4',
    aliases: ['concert-video'],
  },
  'product-repair-video': {
    type: '154',
    media: 'video',
    title: 'Product video repair',
    module: '商详视频修复 / 商品视频修复',
    note: 'Quality Enhancer Scenario - Product; 480x480 -> 2160x2160 MP4',
    aliases: ['product-video'],
  },
  'old-photo-restore': {
    type: '174',
    media: 'photo',
    title: 'Old photo restore',
    module: '老照片 / 老照片修复',
    aliases: ['old-photo', 'restore-old', 'old-photo-repair', 'de-scratch'],
  },
  'night-enhance-video': {
    type: '19',
    media: 'video',
    title: 'Night enhance (high)',
    module: '夜景提升 / 高档',
    note: 'returns MP4 (videodenoise_async low-light route)',
    aliases: ['night-video'],
  },
  'super-res-video': {
    type: '5',
    media: 'video',
    title: 'Super resolution 1080P (video)',
    module: '分辨率修复 / 1080P',
    params: { sr_mode: '1' },
    gears: { '1080p': '1' },
    note: 'returns MP4 (mtvsrv2_async); 480x480 -> 1080x1080 in test',
    aliases: ['super-video'],
  },
  'frame-interpolation': {
    type: '4',
    media: 'video',
    title: 'Frame interpolation',
    module: '视频补帧',
    note: 'returns MP4 (slomo_async); 30 fps 45 frames -> 60 fps 89 frames',
    aliases: ['frames', 'interpolate'],
  },
  'color-enhance-video': {
    type: '14',
    media: 'video',
    title: 'Color boost (video)',
    module: '色彩增强',
    note: 'returns MP4; type 9 is video denoise',
    aliases: ['color-boost-video'],
  },
  'expand-video': {
    type: '36',
    media: 'video',
    title: 'AI expand (video)',
    module: 'AI扩视频',
    aliases: ['outpaint-video', 'ai-expand'],
  },
  cutout: {
    type: '44',
    media: 'video',
    title: 'Video cutout',
    module: '视频抠像 / 自动抠像',
    aliases: ['matting', 'bg-remove'],
  },
};

const ALIASES = {};
for (const [key, f] of Object.entries(FEATURES)) {
  for (const a of f.aliases || []) {
    if (ALIASES[a] && ALIASES[a] !== key) {
      throw new Error(`alias "${a}" maps to both ${ALIASES[a]} and ${key}`);
    }
    ALIASES[a] = key;
  }
}

function resolveFeature(name, opts = {}) {
  const key = ALIASES[name] || name;
  const f = FEATURES[key];
  if (!f) throw new Error(`unknown feature "${name}" (known: ${Object.keys(FEATURES).join(', ')})`);
  const params = Object.assign({}, f.params || {});
  if (opts.gear) {
    if (!f.gears) throw new Error(`feature "${key}" has no gears (${opts.gear})`);
    const v = f.gears[opts.gear];
    if (v == null) throw new Error(`unknown gear "${opts.gear}" for "${key}" (${Object.keys(f.gears).join(' | ')})`);
    params.sr_mode = v;
  }
  Object.assign(params, opts.params || {});
  return {
    key, type: String(f.type), video: f.media === 'video', media: f.media,
    title: f.title, params,
  };
}

// Turns `{ feature: 'super-res', gear: '2k', params: { ... } }` into the flat
// delivery options scenario/type/video/params.
function applyFeature(opts = {}) {
  if (!opts.feature) return opts;
  const f = resolveFeature(opts.feature, { gear: opts.gear, params: opts.params });
  return Object.assign({}, opts, {
    scenario: 'plain',
    type: String(f.type),
    video: f.media === 'video',
    params: f.params,
  });
}

function featureList() {
  return Object.keys(FEATURES).map((key) => ({ key, ...FEATURES[key] }));
}

export { FEATURES, ALIASES, resolveFeature, applyFeature, featureList };
