// 더미 데이터용 일러스트 이미지 (외부 요청 없이 SVG data URI로 생성)
// - productIllust: 상품 종류별 아이템 그림 (정사각형)
// - postIllust:    스타일 게시글용 코디 인물 그림 (세로형 4:5)

const toDataUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// 원색보다 차분한 옷 색상
export const ITEM_COLORS = ['#3f4a5a', '#c9b08a', '#7a8f6b', '#8a5340', '#2b3a5c', '#d9d1c3', '#5a3a22', '#9a614c', '#6b7a99'];

// 색을 어둡게 (스티치/그림자 표현용)
const shade = (hex, amt = -30) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 0xff), b = c(n & 0xff);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

// ── 상품 아이템 ──────────────────────────────────────────
const ITEM_SHAPES = {
  shirt: (c) => `
    <path d="M130 120 L170 100 L200 128 L230 100 L270 120 L322 172 L296 198 L270 178 L270 322 L130 322 L130 178 L104 198 L78 172 Z" fill="${c}"/>
    <path d="M170 100 L200 128 L186 150 L160 112 Z M230 100 L200 128 L214 150 L240 112 Z" fill="${shade(c, -25)}"/>
    <line x1="200" y1="128" x2="200" y2="322" stroke="${shade(c, -35)}" stroke-width="3"/>
    <circle cx="208" cy="170" r="4" fill="${shade(c, -50)}"/><circle cx="208" cy="215" r="4" fill="${shade(c, -50)}"/><circle cx="208" cy="260" r="4" fill="${shade(c, -50)}"/>
    <rect x="148" y="160" width="30" height="34" rx="3" fill="none" stroke="${shade(c, -30)}" stroke-width="3"/>`,
  tee: (c) => `
    <path d="M140 110 Q200 140 260 110 L322 152 L296 198 L266 182 L266 312 L134 312 L134 182 L104 198 L78 152 Z" fill="${c}"/>
    <path d="M140 110 Q200 140 260 110 Q246 146 200 148 Q154 146 140 110 Z" fill="${shade(c, -25)}"/>
    <line x1="134" y1="296" x2="266" y2="296" stroke="${shade(c, -25)}" stroke-width="3"/>`,
  slacks: (c) => `
    <rect x="138" y="84" width="124" height="22" rx="3" fill="${shade(c, -20)}"/>
    <path d="M138 106 L262 106 L278 330 L216 330 L200 176 L184 330 L122 330 Z" fill="${c}"/>
    <path d="M168 120 L158 326 M232 120 L242 326" stroke="${shade(c, -25)}" stroke-width="3"/>`,
  denim: (c) => `
    <rect x="138" y="84" width="124" height="22" rx="3" fill="${shade(c, -20)}"/>
    <path d="M138 106 L262 106 L272 330 L214 330 L200 180 L186 330 L128 330 Z" fill="${c}"/>
    <path d="M148 112 Q160 150 186 112 M252 112 Q240 150 214 112" fill="none" stroke="#e8c9a0" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="M136 316 L186 316 M214 316 L270 316" stroke="#e8c9a0" stroke-width="3" stroke-dasharray="6 5"/>`,
  coat: (c) => `
    <path d="M150 70 L184 58 L200 92 L216 58 L250 70 L292 122 L304 334 L96 334 L108 122 Z" fill="${c}"/>
    <path d="M184 58 L200 92 L186 170 L166 80 Z M216 58 L200 92 L214 170 L234 80 Z" fill="${shade(c, -22)}"/>
    <line x1="200" y1="92" x2="200" y2="334" stroke="${shade(c, -35)}" stroke-width="3"/>
    <rect x="102" y="214" width="196" height="14" fill="${shade(c, -28)}"/>
    <circle cx="214" cy="190" r="5" fill="${shade(c, -60)}"/><circle cx="214" cy="260" r="5" fill="${shade(c, -60)}"/>`,
  blouson: (c) => `
    <path d="M136 112 L176 96 L200 116 L224 96 L264 112 L310 162 L300 270 L100 270 L90 162 Z" fill="${c}"/>
    <rect x="98" y="262" width="204" height="26" rx="6" fill="${shade(c, -25)}"/>
    <path d="M176 96 L200 116 L224 96 L224 82 L176 82 Z" fill="${shade(c, -25)}"/>
    <line x1="200" y1="116" x2="200" y2="288" stroke="#d9d1c3" stroke-width="4"/>
    <path d="M140 190 L170 190 M230 190 L260 190" stroke="${shade(c, -30)}" stroke-width="4" stroke-linecap="round"/>`,
  dress: (c) => `
    <path d="M172 70 L172 90 M228 70 L228 90" stroke="${shade(c, -30)}" stroke-width="5"/>
    <path d="M166 90 L234 90 L242 150 L304 330 L96 330 L158 150 Z" fill="${c}"/>
    <rect x="156" y="146" width="88" height="12" fill="${shade(c, -25)}"/>
    <path d="M180 160 L150 328 M200 160 L200 328 M220 160 L250 328" stroke="${shade(c, -20)}" stroke-width="3"/>`,
  shoes: (c) => `
    <path d="M70 240 L70 190 Q74 164 104 168 L170 178 Q206 184 232 210 Q276 218 326 228 Q346 234 346 254 L346 262 L70 262 Z" fill="${c}"/>
    <path d="M70 262 L346 262 L346 280 Q346 288 336 288 L80 288 Q70 288 70 280 Z" fill="#3a2a1e"/>
    <path d="M104 168 L170 178 Q186 200 178 232 L86 236 Q82 196 104 168 Z" fill="${shade(c, -20)}"/>
    <path d="M190 196 L224 206 M200 186 L236 198" stroke="#f4efe6" stroke-width="4" stroke-linecap="round"/>`,
  bag: (c) => `
    <path d="M160 170 Q160 100 200 100 Q240 100 240 170" fill="none" stroke="${shade(c, -35)}" stroke-width="10"/>
    <rect x="114" y="160" width="172" height="172" rx="10" fill="${c}"/>
    <rect x="114" y="196" width="172" height="16" fill="${shade(c, -20)}"/>
    <rect x="166" y="250" width="68" height="40" rx="4" fill="none" stroke="${shade(c, -30)}" stroke-width="3"/>`,
};

// 상품 컷별 변형 (상세 화면에서 여러 장을 구분하기 위한 용도)
const PRODUCT_VIEWS = {
  front: '',
  tilted: 'rotate(-14 200 200)',
  upper: 'translate(-160 -100) scale(1.8)',
  lower: 'translate(-160 -270) scale(1.8)',
};

// type: shirt | tee | slacks | denim | coat | blouson | dress | shoes | bag
// view: front(기본) | tilted | upper(상단 확대) | lower(하단 확대)
export const productIllust = (type, bg, color, view = 'front') => {
  const shape = (ITEM_SHAPES[type] || ITEM_SHAPES.tee)(color);
  return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="${bg}"/>
    <ellipse cx="200" cy="352" rx="130" ry="12" fill="#000" opacity="0.06"/>
    <g transform="${PRODUCT_VIEWS[view] || ''}">${shape}</g>
  </svg>`);
};

// ── 스타일 게시글 (코디 인물) ─────────────────────────────
// outfit: { top, bottom, shoes, coat?, skirt?, hair, longHair? }
const figure = (o) => {
  const skin = '#ecc9a6';
  const hair = o.longHair
    ? `<path d="M248 178 Q246 108 300 108 Q354 108 352 178 L360 280 L330 280 L330 190 L270 190 L270 280 L240 280 Z" fill="${o.hair}"/>`
    : `<path d="M252 170 Q250 112 300 112 Q350 112 348 170 Q340 140 300 138 Q262 140 252 170 Z" fill="${o.hair}"/>`;
  const bottom = o.skirt
    ? `<rect x="250" y="590" width="34" height="62" fill="${skin}"/><rect x="316" y="590" width="34" height="62" fill="${skin}"/>
       <path d="M216 428 L384 428 L420 600 L180 600 Z" fill="${o.bottom}"/>`
    : `<path d="M212 428 L388 428 L378 646 L314 646 L300 486 L286 646 L222 646 Z" fill="${o.bottom}"/>
       <path d="M254 440 L250 640 M346 440 L350 640" stroke="${shade(o.bottom, -20)}" stroke-width="3"/>`;
  const top = `
    <path d="M222 238 L182 420 L208 426 L242 300 Z" fill="${o.top}"/>
    <path d="M378 238 L418 420 L392 426 L358 300 Z" fill="${o.top}"/>
    <circle cx="195" cy="432" r="13" fill="${skin}"/><circle cx="405" cy="432" r="13" fill="${skin}"/>
    <path d="M220 236 L380 236 L398 432 L202 432 Z" fill="${o.top}"/>
    <path d="M276 236 Q300 262 324 236" fill="none" stroke="${shade(o.top, -25)}" stroke-width="4"/>`;
  const coat = o.coat ? `
    <path d="M216 232 L176 452 L206 458 L242 300 Z" fill="${o.coat}"/>
    <path d="M384 232 L424 452 L394 458 L358 300 Z" fill="${o.coat}"/>
    <path d="M216 232 L276 232 L300 300 L280 560 L192 560 Z" fill="${o.coat}"/>
    <path d="M384 232 L324 232 L300 300 L320 560 L408 560 Z" fill="${o.coat}"/>
    <path d="M276 232 L300 300 L268 330 L252 240 Z M324 232 L300 300 L332 330 L348 240 Z" fill="${shade(o.coat, -22)}"/>` : '';
  return `
    ${o.longHair ? hair : ''}
    <rect x="286" y="206" width="28" height="36" fill="${skin}"/>
    <circle cx="300" cy="170" r="48" fill="${skin}"/>
    ${o.longHair ? '' : hair}
    ${bottom}
    <rect x="214" y="644" width="80" height="22" rx="11" fill="${o.shoes}"/>
    <rect x="306" y="644" width="80" height="22" rx="11" fill="${o.shoes}"/>
    ${top}
    ${coat}`;
};

export const POST_OUTFITS = [
  { top: '#f4efe6', bottom: '#2b3a5c', shoes: '#1f1f1f', hair: '#2a1d15' },                                   // 출근룩
  { top: '#c9b08a', bottom: '#5b7db1', shoes: '#f4efe6', hair: '#5a3a22', longHair: true },                  // 카페 코디
  { top: '#f4efe6', bottom: '#2b2b2b', shoes: '#5a3a22', coat: '#b8956a', hair: '#2a1d15' },                 // 레이어드
  { top: '#2b2b2b', bottom: '#1f1f1f', shoes: '#111111', hair: '#111111', longHair: true },                  // 올블랙
  { top: '#a9c4e0', bottom: '#d9cbb0', shoes: '#f4efe6', hair: '#3b2a1e' },                                   // 셔츠
  { top: '#2b3a5c', bottom: '#3f4a5a', shoes: '#1f1f1f', coat: '#8c8f96', hair: '#2a1d15', longHair: true }, // 첫 코트
  { top: '#6f93c4', bottom: '#3d5f91', shoes: '#f4efe6', hair: '#5a3a22' },                                   // 데님 온 데님
  { top: '#7a8f6b', bottom: '#efe6d2', shoes: '#8a5340', hair: '#3b2a1e', longHair: true, skirt: true },     // 여행
];

export const postIllust = (outfitIndex, bg, accent = '#ffffff') => {
  const o = POST_OUTFITS[outfitIndex % POST_OUTFITS.length];
  return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
    <rect width="600" height="750" fill="${bg}"/>
    <circle cx="300" cy="360" r="230" fill="${accent}" opacity="0.45"/>
    <ellipse cx="300" cy="672" rx="170" ry="16" fill="#000" opacity="0.07"/>
    ${figure(o)}
  </svg>`);
};

// ── 브랜드 배너 / 로고 ───────────────────────────────────
// 배너: 그라데이션 배경 + 오른쪽에 대표 아이템 3개 (1200x300)
export const brandBannerIllust = (from, to, items) => {
  const placed = items.slice(0, 3).map(([type, color], i) =>
    `<g transform="translate(${600 + i * 190} 20) scale(0.65)">${(ITEM_SHAPES[type] || ITEM_SHAPES.tee)(color)}</g>`
  ).join('');
  return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="1200" height="300" fill="url(#g)"/>
    <circle cx="880" cy="150" r="190" fill="#ffffff" opacity="0.12"/>
    ${placed}
  </svg>`);
};

// 로고: 단색 배경 + 굵은 기울임 이니셜 (200x200)
export const brandLogoIllust = (initials, bg, fg = '#ffffff') => toDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">`
  + `<rect width="200" height="200" fill="${bg}"/>`
  + `<text x="100" y="104" fill="${fg}" font-family="Arial, sans-serif" font-size="72" font-weight="900" `
  + `font-style="italic" text-anchor="middle" dominant-baseline="middle">${initials}</text></svg>`
);
