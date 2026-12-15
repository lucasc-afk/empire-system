// SVG data URIs as high-craft default placeholders (replaceable anytime via ImgBB in Super Admin Console)
export const CE_EMBLEM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="ceg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDE68A"/>
      <stop offset="50%" stop-color="#D4AF37"/>
      <stop offset="100%" stop-color="#92400E"/>
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="94" fill="#0A192F" stroke="url(#ceg)" stroke-width="5"/>
  <circle cx="100" cy="100" r="80" fill="none" stroke="url(#ceg)" stroke-width="1.5" stroke-dasharray="6 4"/>
  <path d="M100 28 L116 68 L160 72 L126 100 L138 144 L100 120 L62 144 L74 100 L40 72 L84 68 Z" fill="url(#ceg)"/>
  <circle cx="100" cy="96" r="18" fill="#0A192F" stroke="#FDE68A" stroke-width="3"/>
  <text x="100" y="102" text-anchor="middle" fill="#FDE68A" font-size="14" font-family="sans-serif" font-weight="bold">CE</text>
  <text x="100" y="172" text-anchor="middle" fill="#D4AF37" font-size="11" font-family="sans-serif" letter-spacing="2">CHANG EMPIRE</text>
</svg>
`)}`;

export const WE_EMBLEM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="weg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDA4AF"/>
      <stop offset="50%" stop-color="#E11D48"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
  </defs>
  <polygon points="100,8 182,54 182,146 100,192 18,146 18,54" fill="#1A0B0E" stroke="url(#weg)" stroke-width="5"/>
  <polygon points="100,24 168,62 168,138 100,176 32,138 32,62" fill="none" stroke="#CBD5E1" stroke-width="1.5" opacity="0.7"/>
  <path d="M100 38 L138 100 L100 154 L62 100 Z" fill="url(#weg)" opacity="0.9"/>
  <circle cx="100" cy="96" r="18" fill="#1A0B0E" stroke="#F8FAFC" stroke-width="2.5"/>
  <text x="100" y="102" text-anchor="middle" fill="#FDA4AF" font-size="14" font-family="sans-serif" font-weight="bold">WE</text>
  <text x="100" y="168" text-anchor="middle" fill="#E2E8F0" font-size="11" font-family="sans-serif" letter-spacing="2">WU EMPIRE</text>
</svg>
`)}`;

export const CE_FLAG_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
  <rect width="320" height="200" fill="#0A192F"/>
  <rect y="82" width="320" height="36" fill="#D4AF37" opacity="0.22"/>
  <rect y="94" width="320" height="12" fill="#D4AF37"/>
  <circle cx="160" cy="100" r="46" fill="#0A192F" stroke="#D4AF37" stroke-width="4"/>
  <path d="M160 64 L170 88 L196 90 L176 106 L182 132 L160 118 L138 132 L144 106 L124 90 L150 88 Z" fill="#FDE68A"/>
</svg>
`)}`;

export const WE_FLAG_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
  <rect width="320" height="200" fill="#1A0B0E"/>
  <polygon points="0,0 130,0 70,200 0,200" fill="#E11D48" opacity="0.85"/>
  <polygon points="320,0 190,0 250,200 320,200" fill="#E11D48" opacity="0.3"/>
  <polygon points="160,46 202,100 160,154 118,100" fill="#E11D48" stroke="#F8FAFC" stroke-width="3"/>
  <text x="160" y="106" text-anchor="middle" fill="#FFFFFF" font-size="18" font-family="sans-serif" font-weight="bold">WU</text>
</svg>
`)}`;

export const DEFAULT_WORLD_MAP_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 680">
  <defs>
    <radialGradient id="ocean" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="680" fill="url(#ocean)"/>
  <rect width="1200" height="680" fill="url(#grid)"/>
  <!-- Western Continent: CHANG EMPIRE -->
  <path d="M 90 150 Q 210 70 360 110 T 520 210 Q 540 350 450 470 T 260 560 Q 130 510 100 370 Z"
        fill="rgba(10,25,47,0.9)" stroke="#D4AF37" stroke-width="3"/>
  <text x="295" y="325" text-anchor="middle" fill="rgba(212,175,55,0.28)" font-size="36" font-weight="bold" font-family="sans-serif" letter-spacing="4">CHANG EMPIRE</text>
  <!-- Strait Border -->
  <line x1="600" y1="40" x2="600" y2="640" stroke="rgba(248,250,252,0.2)" stroke-dasharray="10 8" stroke-width="2"/>
  <text x="600" y="34" text-anchor="middle" fill="#94A3B8" font-size="14" font-family="monospace">IMPERIAL DEMARCATION STRAIT</text>
  <!-- Eastern Continent: WU EMPIRE -->
  <path d="M 680 130 Q 840 65 990 125 T 1110 310 Q 1085 480 960 555 T 740 500 Q 650 380 680 130 Z"
        fill="rgba(26,11,14,0.9)" stroke="#E11D48" stroke-width="3"/>
  <text x="895" y="325" text-anchor="middle" fill="rgba(225,29,72,0.28)" font-size="36" font-weight="bold" font-family="sans-serif" letter-spacing="4">WU EMPIRE</text>
  <!-- Islands -->
  <ellipse cx="600" cy="340" rx="46" ry="26" fill="rgba(30,41,59,0.95)" stroke="#38BDF8" stroke-width="2"/>
  <text x="600" y="345" text-anchor="middle" fill="#BAE6FD" font-size="11" font-family="sans-serif">中性外交島</text>
</svg>
`)}`;

export const makeRankInsigniaSvg = (bars = 1, color = '#D4AF37') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <rect width="80" height="80" rx="14" fill="#0F172A" stroke="${color}" stroke-width="3"/>
    ${Array.from({ length: Math.min(bars, 5) })
      .map((_, i) => `<polygon points="40,${14 + i * 11} 62,${22 + i * 11} 40,${19 + i * 11} 18,${22 + i * 11}" fill="${color}"/>`)
      .join('')}
  </svg>
`)}`;

export const DEFAULT_EMPIRES = {
  CE: {
    code: 'CE',
    nameZh: '大張帝國',
    nameEn: 'CHANG EMPIRE',
    currencyName: '張幣',
    currencyCode: 'CED',
    domain: '@ce.empire',
    primaryColor: '#0A192F',
    accentColor: '#D4AF37',
    glowColor: 'rgba(212, 175, 55, 0.35)',
    motto: '海天一色・金龍永昌',
    flagUrl: CE_FLAG_SVG,
    emblemUrl: CE_EMBLEM_SVG,
    anthemUrl: '',
    foundingDate: '2026-01-01',
    eraName: '張皇紀元',
  },
  WE: {
    code: 'WE',
    nameZh: '大吳帝國',
    nameEn: 'WU EMPIRE',
    currencyName: '吳幣',
    currencyCode: 'WED',
    domain: '@we.empire',
    primaryColor: '#1A0B0E',
    accentColor: '#E11D48',
    glowColor: 'rgba(225, 29, 72, 0.38)',
    motto: '曜石緋鋒・赤凰破曉',
    flagUrl: WE_FLAG_SVG,
    emblemUrl: WE_EMBLEM_SVG,
    anthemUrl: '',
    foundingDate: '2026-01-01',
    eraName: '吳元紀元',
  },
};

export const DEFAULT_RANKS = {
  rank_1: { id: 'rank_1', name: '列兵 (Private)', order: 1, empire: 'BOTH', insigniaUrl: makeRankInsigniaSvg(1, '#94A3B8') },
  rank_2: { id: 'rank_2', name: '士官長 (Sergeant Major)', order: 2, empire: 'BOTH', insigniaUrl: makeRankInsigniaSvg(2, '#38BDF8') },
  rank_3: { id: 'rank_3', name: '少尉 (Second Lieutenant)', order: 3, empire: 'BOTH', insigniaUrl: makeRankInsigniaSvg(3, '#FBBF24') },
  rank_4: { id: 'rank_4', name: '上校 (Colonel)', order: 4, empire: 'BOTH', insigniaUrl: makeRankInsigniaSvg(4, '#D4AF37') },
  rank_5: { id: 'rank_5', name: '帝國元帥 (Grand Marshal)', order: 5, empire: 'BOTH', insigniaUrl: makeRankInsigniaSvg(5, '#E11D48') },
};

export const DEFAULT_MEDALS = {
  medal_gold_star: {
    id: 'medal_gold_star',
    name: '帝國金星勳章',
    description: '表彰對帝國建設與政務穩定有卓越貢獻之公民',
    icon: '🏅',
    color: '#D4AF37',
  },
  medal_crimson_valor: {
    id: 'medal_crimson_valor',
    name: '赤血英勇勳章',
    description: '授予軍事演習與邊境防衛表現傑出之軍職人員',
    icon: '🎖️',
    color: '#E11D48',
  },
  medal_diplomat: {
    id: 'medal_diplomat',
    name: '雙國金鑰外交章',
    description: '促進大張帝國與大吳帝國友好條約與跨國合作之榮譽',
    icon: '🕊️',
    color: '#38BDF8',
  },
};

export const DEFAULT_CONFIG = {
  empires: DEFAULT_EMPIRES,
  exchangeRate: {
    CED_TO_WED: 1.0,
    WED_TO_CED: 1.0,
    taxRate: 0.05,
  },
  diplomacy: {
    status: 'ALLIANCE', // ALLIANCE | NORMAL | FRICTION | MARTIAL_LAW
    summary: '大張帝國與大吳帝國目前維持戰略同盟與跨海自由通商協定。',
  },
  defcon: {
    level: 5, // 1..5
    martialLaw: false,
    announcement: '全境和平戒備，所有邊境關口正常通行。',
  },
  isolation: {
    isolateNews: false,
    isolateDiplomacy: false,
    isolateLaws: false,
  },
  nationalDay: {
    active: false,
    title: '雙帝國聯合國慶盛典',
  },
  nationalDayEnvelope: {
    active: false,
    amountCED: 888,
    amountWED: 888,
    claimedBy: {},
  },
  treasury: {
    CED: 1000000,
    WED: 1000000,
  },
  mapImageUrl: DEFAULT_WORLD_MAP_SVG,
  ranks: DEFAULT_RANKS,
  medals: DEFAULT_MEDALS,
  ebs: {
    active: false,
    id: '',
    title: '',
    message: '',
    issuedAt: 0,
  },
};

export const DEFAULT_SHOP_ITEMS = {
  passport_black_gold: {
    id: 'passport_black_gold',
    name: '黑金外交特使護照封面',
    category: 'PASSPORT_THEME',
    themeKey: 'black-gold',
    price: 500,
    currency: 'CED',
    description: '解鎖「黑金外交」專屬電子護照封面與燙金邊框特效。',
    active: true,
  },
  passport_crimson_royal: {
    id: 'passport_crimson_royal',
    name: '紅金皇室御賜護照封面',
    category: 'PASSPORT_THEME',
    themeKey: 'crimson-royal',
    price: 500,
    currency: 'WED',
    description: '解鎖「紅金皇室」專屬電子護照封面與緋紅絲絨紋理。',
    active: true,
  },
  chat_glow_gold: {
    id: 'chat_glow_gold',
    name: '流光金聊天室尊榮名稱',
    category: 'CHAT_GLOW',
    glowKey: 'glow-name-gold',
    price: 350,
    currency: 'CED',
    description: '於外交聊天室與本國加密頻道顯示流光金發光暱稱特效。',
    active: true,
  },
  chat_glow_crimson: {
    id: 'chat_glow_crimson',
    name: '緋紅閃耀聊天室名稱特效',
    category: 'CHAT_GLOW',
    glowKey: 'glow-name-crimson',
    price: 350,
    currency: 'WED',
    description: '於外交聊天室顯示大吳皇室緋紅閃耀暱稱特效。',
    active: true,
  },
  title_imperial_envoy: {
    id: 'title_imperial_envoy',
    name: '自訂稱號：帝國特命全權大使',
    category: 'CUSTOM_TITLE',
    titleValue: '帝國特命全權大使',
    price: 800,
    currency: 'CED',
    description: '購買後自動佩戴專屬尊榮稱號，同步顯示於聊天室與名錄。',
    active: true,
  },
  land_ce_harbor: {
    id: 'land_ce_harbor',
    name: '張都金龍灣一號莊園地契',
    category: 'LAND_DEED',
    price: 2500,
    currency: 'CED',
    description: '位於大張帝國首都金龍灣的臨海特級地產，購得即登上國家領土地圖。',
    mapCoord: { x: 24, y: 42, empire: 'CE', province: '金龍直轄省' },
    active: true,
  },
  land_we_obsidian: {
    id: 'land_we_obsidian',
    name: '吳京曜石宮前皇家領地權狀',
    category: 'LAND_DEED',
    price: 2500,
    currency: 'WED',
    description: '大吳帝國核心曜石區的商業與貴族領地，購得即同步登記領土地圖。',
    mapCoord: { x: 76, y: 45, empire: 'WE', province: '曜石中央省' },
    active: true,
  },
};

export const DEFAULT_MAP_MARKERS = {
  marker_ce_capital: {
    id: 'marker_ce_capital',
    type: 'PROVINCE',
    empire: 'CE',
    name: '張京・金龍特別市',
    governor: '最高統治者直轄',
    description: '大張帝國政治、金融與海軍司令部所在地。',
    x: 24,
    y: 28,
    ownerUid: '',
    ownerName: '',
  },
  marker_we_capital: {
    id: 'marker_we_capital',
    type: 'PROVINCE',
    empire: 'WE',
    name: '吳都・曜石皇城',
    governor: '最高統治者直轄',
    description: '大吳帝國最高軍政樞紐與皇家禁衛軍總部。',
    x: 75,
    y: 28,
    ownerUid: '',
    ownerName: '',
  },
  marker_neutral_island: {
    id: 'marker_neutral_island',
    type: 'PROVINCE',
    empire: 'BOTH',
    name: '雙國海峽・中性外交島',
    governor: '聯合外交委員會',
    description: '雙帝國條約簽署館與跨國海關總署駐地。',
    x: 50,
    y: 50,
    ownerUid: '',
    ownerName: '',
  },
  marker_land_ce_harbor: {
    id: 'marker_land_ce_harbor',
    type: 'LAND_PLOT',
    empire: 'CE',
    name: '張都金龍灣一號莊園',
    governor: '金龍直轄省',
    description: '商城可購置地塊（對應 land_ce_harbor）。',
    shopItemId: 'land_ce_harbor',
    price: 2500,
    currency: 'CED',
    x: 24,
    y: 42,
    ownerUid: '',
    ownerName: '',
  },
  marker_land_we_obsidian: {
    id: 'marker_land_we_obsidian',
    type: 'LAND_PLOT',
    empire: 'WE',
    name: '吳京曜石宮前皇家領地',
    governor: '曜石中央省',
    description: '商城可購置地塊（對應 land_we_obsidian）。',
    shopItemId: 'land_we_obsidian',
    price: 2500,
    currency: 'WED',
    x: 76,
    y: 45,
    ownerUid: '',
    ownerName: '',
  },
};

export const DEFAULT_LAWS = {
  law_1: {
    id: 'law_1',
    empire: 'BOTH',
    chapter: '第一章・雙帝國主權與最高統治憲章',
    title: '第一條 最高元首之至高權柄',
    content:
      '大張帝國（CHANG EMPIRE）與大吳帝國（WU EMPIRE）皆奉唯一最高管理員為至高元首。凡內閣大臣所提奏摺、跨國條約、簽證核發與官員任免，須經最高管理員御批核准後始生法律效力。',
    updatedAt: Date.now(),
  },
  law_2: {
    id: 'law_2',
    empire: 'CE',
    chapter: '第二章・大張帝國公民權利與戶政法',
    title: '第一條 國民身分與自由通商',
    content:
      '凡經戶政與移民署核准入籍並獲頒 CE 國民編號者，享有本國加密通訊、張幣（CED）帳本交易、土地購置與參與全民公投之權利。',
    updatedAt: Date.now(),
  },
  law_3: {
    id: 'law_3',
    empire: 'WE',
    chapter: '第三章・大吳帝國國防與戰備條例',
    title: '第一條 DEFCON 戰備與戒嚴規範',
    content:
      '當最高統帥部發布戒嚴或 DEFCON 提升時，所有邊境電子簽證與外交大廳即刻封鎖，現役軍職人員須依動員令即時報到並回報任務進度。',
    updatedAt: Date.now(),
  },
};
