// 관리자 화면 확인용 더미 데이터 (개발 서버 + mock 모드에서만 사용)
// 응답 형태는 백엔드 DTO 기준 (src/api 주석 참고)

import { productIllust, postIllust, brandBannerIllust, brandLogoIllust, ITEM_COLORS } from './mockIllust';

// ── 이미지: 외부 요청 없이 SVG data URI로 생성 ─────────────────
export const placeholderImg = (text, bg = '#e5e7eb', fg = '#6b7280', w = 400, h = 400) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<rect width="100%" height="100%" fill="${bg}"/>`
    + `<text x="50%" y="50%" fill="${fg}" font-family="sans-serif" font-size="${Math.round(Math.min(w, h) / 9)}" `
    + `font-weight="600" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const PALETTE = ['#dbeafe', '#fce7f3', '#dcfce7', '#fef3c7', '#ede9fe', '#ffedd5', '#e0f2fe', '#f1f5f9'];
const pick = (arr, i) => arr[i % arr.length];

// 고정 시드 난수 (새로고침해도 같은 데이터)
let seed = 20261217;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

const daysAgo = (n, hour = 12) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, randInt(0, 59), 0, 0);
  // 백엔드 LocalDateTime 형식 (타임존 없음)
  const pad = (v) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
};

// ── 카테고리 / 키워드 ─────────────────────────────────────
export const categories = [
  { id: 1, name: 'TOP', korName: '상의', engName: 'Top', defaultSizes: 'S,M,L,XL', active: true },
  { id: 2, name: 'BOTTOM', korName: '하의', engName: 'Bottom', defaultSizes: 'S,M,L,XL', active: true },
  { id: 3, name: 'OUTER', korName: '아우터', engName: 'Outer', defaultSizes: 'S,M,L,XL', active: true },
  { id: 4, name: 'DRESS', korName: '원피스', engName: 'Dress', defaultSizes: 'S,M,L', active: true },
  { id: 5, name: 'SHOES', korName: '신발', engName: 'Shoes', defaultSizes: '240,250,260,270,280', active: true },
  { id: 6, name: 'BAG', korName: '가방', engName: 'Bag', defaultSizes: 'FREE', active: false },
];

export const keywords = [
  { id: 1, keyword: '오버핏 셔츠', categoryId: 1, categoryName: '상의', active: true, createdAt: daysAgo(30) },
  { id: 2, keyword: '와이드 슬랙스', categoryId: 2, categoryName: '하의', active: true, createdAt: daysAgo(25) },
  { id: 3, keyword: '울 코트', categoryId: 3, categoryName: '아우터', active: true, createdAt: daysAgo(20) },
  { id: 4, keyword: '데님 자켓', categoryId: 3, categoryName: '아우터', active: false, createdAt: daysAgo(12) },
  { id: 5, keyword: '러닝화', categoryId: 5, categoryName: '신발', active: true, createdAt: daysAgo(5) },
];

// ── 브랜드 ───────────────────────────────────────────────
const BRAND_NAMES = ['Archive Studio', 'Mono Basic', 'Urban Thread', 'Nordic Line', 'Seoul Edit', 'Field Works'];
const LOCATIONS = ['서울 성동구', '서울 마포구', '부산 해운대구', '서울 강남구', '경기 성남시', '대구 중구'];

// 브랜드별 배너 색 (왼쪽 → 오른쪽 그라데이션), 로고 색, 대표 아이템
const BRAND_LOOKS = [
  { from: '#1c2640', to: '#3d5585', logo: '#2b3a5c', items: [['coat', '#c9b08a'], ['shirt', '#f4efe6'], ['slacks', '#8a5340']] },
  { from: '#262626', to: '#5a5a5a', logo: '#222222', items: [['tee', '#f4efe6'], ['denim', '#4f6f9f'], ['shoes', '#f4efe6']] },
  { from: '#3a1f17', to: '#a8664e', logo: '#8a5340', items: [['blouson', '#c9b08a'], ['tee', '#3f4a5a'], ['bag', '#2e1a14']] },
  { from: '#1b2b25', to: '#3f6052', logo: '#2c4239', items: [['coat', '#8c8f96'], ['slacks', '#d9d1c3'], ['shoes', '#5a3a22']] },
  { from: '#2a0a10', to: '#923546', logo: '#7a2433', items: [['dress', '#efe6d2'], ['shirt', '#a9c4e0'], ['bag', '#c98f6c']] },
  { from: '#2e2a1f', to: '#8a7a4f', logo: '#5a4e2e', items: [['blouson', '#7a8f6b'], ['denim', '#4f6f9f'], ['shoes', '#3a2a1e']] },
];

export const brands = BRAND_NAMES.map((brandNm, i) => ({
  id: i + 1,
  brandNm,
  brandNum: `10${i + 1}-86-${String(10000 + i * 137).slice(0, 5)}`,
  brandLocation: LOCATIONS[i],
  brandDc: `${brandNm}의 데일리 컬렉션 브랜드입니다.`,
  imgPath: brandLogoIllust(brandNm.split(' ').map((w) => w[0]).join(''), BRAND_LOOKS[i % BRAND_LOOKS.length].logo),
  imgNm: `brand-${i + 1}.png`,
  imgOriginNm: `brand-${i + 1}.png`,
  bannerImgPath: brandBannerIllust(BRAND_LOOKS[i % BRAND_LOOKS.length].from, BRAND_LOOKS[i % BRAND_LOOKS.length].to, BRAND_LOOKS[i % BRAND_LOOKS.length].items),
}));

// ── 상품 ─────────────────────────────────────────────────
const PRODUCT_TEMPLATES = [
  { type: 'shirt', nm: '오버핏 옥스포드 셔츠', en: 'Oversized Oxford Shirt', cat: 1, price: 59000 },
  { type: 'tee', nm: '헤비웨이트 반팔 티셔츠', en: 'Heavyweight Tee', cat: 1, price: 29000 },
  { type: 'slacks', nm: '와이드 울 슬랙스', en: 'Wide Wool Slacks', cat: 2, price: 79000 },
  { type: 'denim', nm: '스트레이트 데님 팬츠', en: 'Straight Denim Pants', cat: 2, price: 69000 },
  { type: 'coat', nm: '싱글 울 코트', en: 'Single Wool Coat', cat: 3, price: 259000 },
  { type: 'blouson', nm: '라이트 블루종', en: 'Light Blouson', cat: 3, price: 139000 },
  { type: 'dress', nm: '플리츠 롱 원피스', en: 'Pleated Long Dress', cat: 4, price: 98000 },
  { type: 'shoes', nm: '레더 더비 슈즈', en: 'Leather Derby Shoes', cat: 5, price: 179000 },
  { type: 'bag', nm: '캔버스 토트백', en: 'Canvas Tote Bag', cat: 6, price: 49000 },
];

let productImgId = 1;
let sizeId = 1;
export const products = [];
brands.forEach((brand, bi) => {
  for (let k = 0; k < 5; k += 1) {
    const t = pick(PRODUCT_TEMPLATES, bi * 2 + k);
    const category = categories.find((c) => c.id === t.cat);
    const id = products.length + 1;
    const sizes = category.defaultSizes.split(',').map((sizeNm) => ({ id: sizeId++, sizeNm, quantity: randInt(0, 30) }));
    products.push({
      id,
      productNm: `${brand.brandNm.split(' ')[0]} ${t.nm}`,
      productEnNm: `${brand.brandNm.split(' ')[0]} ${t.en}`,
      productCode: `P${String(bi + 1).padStart(2, '0')}${String(k + 1).padStart(3, '0')}`,
      productPrice: t.price + randInt(0, 4) * 5000,
      productQuantity: sizes.reduce((sum, s) => sum + s.quantity, 0),
      brandId: brand.id,
      brandNm: brand.brandNm,
      category,
      images: [{ id: productImgId++, imgPath: productIllust(t.type, pick(PALETTE, id), t.type === 'denim' ? '#4f6f9f' : pick(ITEM_COLORS, id + bi)), imgNm: `p${id}.png`, imgOriginNm: `p${id}.png` }],
      sizes,
      reviewCount: 0,
      orderCount: 0,
      hidden: id % 11 === 0,
    });
  }
});

// ── 주문 (최근 90일) ──────────────────────────────────────
const NAMES = ['김민준', '이서연', '박도윤', '최지우', '정하준', '강서윤', '조예준', '윤지민', '장시우', '임수아'];
const ADDRESSES = ['서울 성동구 왕십리로 12', '서울 마포구 양화로 45', '부산 해운대구 해운대로 210', '경기 성남시 분당구 판교로 88', '인천 연수구 송도과학로 32'];

export const orders = [];
for (let i = 0; i < 48; i += 1) {
  const product = pick(products, randInt(0, products.length - 1));
  const day = randInt(0, 89);
  const status = day > 14 ? (rand() < 0.12 ? 'CANCELLED' : 'DELIVERED')
    : day > 5 ? pick(['SHIPPING', 'DELIVERED', 'CANCELLED', 'SHIPPING'], i)
      : pick(['PAYMENT_COMPLETE', 'PAYMENT_COMPLETE', 'SHIPPING'], i);
  const quantity = randInt(1, 3);
  const totalPrice = product.productPrice * quantity;
  const usedPoint = rand() < 0.3 ? randInt(1, 5) * 1000 : 0;
  const couponDiscount = rand() < 0.25 ? 5000 : 0;
  const name = pick(NAMES, i);
  product.orderCount += 1;
  orders.push({
    id: 1000 + i,
    userId: `user${(i % 10) + 1}@example.com`,
    userNm: name,
    productNm: product.productNm,
    productImgPath: product.images[0].imgPath,
    quantity,
    totalPrice,
    usedPoint,
    couponDiscount,
    actualPayment: totalPrice - usedPoint - couponDiscount,
    status,
    orderDate: daysAgo(day, randInt(9, 22)),
    shippingAddress: pick(ADDRESSES, i),
    recipientName: name,
    recipientPhone: `010-${randInt(1000, 9999)}-${randInt(1000, 9999)}`,
    trackingNumber: status === 'SHIPPING' || status === 'DELIVERED' ? String(randInt(100000000, 999999999)) + String(randInt(100, 999)) : null,
    sizeNm: product.sizes.length ? pick(product.sizes, i).sizeNm : null,
    // mock 내부용 (응답 DTO에는 없음): 협력 업체 brandId 필터에 사용
    _brandId: product.brandId,
  });
}
orders.sort((a, b) => (a.orderDate < b.orderDate ? 1 : -1));

// ── 리뷰 ─────────────────────────────────────────────────
const REVIEW_TEXTS = [
  '핏이 생각보다 훨씬 좋아요. 재구매 의사 있습니다.',
  '색감이 화면이랑 거의 같아요. 배송도 빨랐습니다.',
  '사이즈가 살짝 크게 나온 편이라 한 치수 작게 추천해요.',
  '소재가 탄탄하고 마감이 깔끔합니다.',
  '가격 대비 만족스러워요.',
  '세탁 후에 조금 줄었어요. 그래도 예쁩니다.',
];
export const reviews = [];
products.forEach((product, pi) => {
  const count = pi % 4 === 3 ? 0 : randInt(1, 14);
  for (let r = 0; r < count; r += 1) {
    reviews.push({
      id: reviews.length + 1,
      orderId: 5000 + reviews.length,
      productId: product.id,
      productNm: product.productNm,
      userId: (r % 10) + 1,
      userNm: pick(NAMES, r + pi),
      rating: pick([5, 5, 4, 4, 5, 3, 2, 4], r + pi),
      content: pick(REVIEW_TEXTS, r + pi),
      createdDate: daysAgo(randInt(1, 80)),
      updatedDate: null,
      imgPaths: r % 3 === 0 ? [placeholderImg('리뷰', pick(PALETTE, r), '#6b7280', 300, 300)] : [],
    });
  }
  product.reviewCount = count;
});

// ── 배너 ─────────────────────────────────────────────────
export const banners = [
  { id: 1, title: '2026 F/W 컬렉션', highlight: 'NEW SEASON', description: '이번 시즌 새로 들어온 아우터를 만나보세요.', buttonText: '보러가기', buttonUrl: '/shop', sortOrder: 1, active: true, imgPath: '/images/banner/banner-fw.svg' },
  { id: 2, title: '윈터 세일 최대 40%', highlight: 'SALE', description: '인기 상품 한정 수량 할인.', buttonText: '세일 상품', buttonUrl: '/shop?sort=sale', sortOrder: 2, active: true, imgPath: '/images/banner/banner-sale.svg' },
  { id: 3, title: '브랜드 위크: Mono Basic', highlight: 'BRAND', description: '브랜드 위크 기간 한정 혜택.', buttonText: '브랜드관', buttonUrl: '/brand/2', sortOrder: 3, active: false, imgPath: '/images/banner/banner-style.svg' },
];

// ── 쿠폰 ─────────────────────────────────────────────────
const dateOffset = (days) => daysAgo(-days, 0).slice(0, 16) + ':00';
export const coupons = [
  { id: 1, code: 'WELCOME5000', name: '신규 가입 쿠폰', discountType: 'FIXED', discountValue: 5000, minOrderPrice: 30000, maxDiscountPrice: 0, totalQuantity: 1000, issuedCount: 412, startAt: dateOffset(-60), endAt: dateOffset(120), targetCategoryIds: [], targetBrandIds: [] },
  { id: 2, code: 'WINTER10', name: '윈터 10% 할인', discountType: 'PERCENT', discountValue: 10, minOrderPrice: 50000, maxDiscountPrice: 20000, totalQuantity: 500, issuedCount: 233, startAt: dateOffset(-10), endAt: dateOffset(20), targetCategoryIds: [3], targetBrandIds: [] },
  { id: 3, code: 'MONO15', name: 'Mono Basic 브랜드 위크', discountType: 'PERCENT', discountValue: 15, minOrderPrice: 0, maxDiscountPrice: 30000, totalQuantity: 300, issuedCount: 0, startAt: dateOffset(7), endAt: dateOffset(14), targetCategoryIds: [], targetBrandIds: [2] },
  { id: 4, code: 'AUTUMN3000', name: '가을 시즌 쿠폰', discountType: 'FIXED', discountValue: 3000, minOrderPrice: 20000, maxDiscountPrice: 0, totalQuantity: 200, issuedCount: 200, startAt: dateOffset(-90), endAt: dateOffset(-30), targetCategoryIds: [], targetBrandIds: [] },
];

// ── 관리자 계정 (mock 로그인: 아이디만 맞으면 비밀번호 무관) ──────
export const admins = [
  { id: 1, memberId: 'super', memberNm: '최고관리자', brandId: null, brandNm: null, adminRole: 'SUPER_ADMIN' },
  { id: 2, memberId: 'admin', memberNm: '운영관리자', brandId: null, brandNm: null, adminRole: 'ADMIN' },
  { id: 3, memberId: 'partner', memberNm: '아카이브담당', brandId: 1, brandNm: brands[0].brandNm, adminRole: 'PARTNER' },
  { id: 4, memberId: 'partner2', memberNm: '모노담당', brandId: 2, brandNm: brands[1].brandNm, adminRole: 'PARTNER' },
];

// ══════════════════════ 사용자 화면용 ══════════════════════

// ── 사용자 (mock 로그인: 아이디/비밀번호 무관, 항상 1번 사용자) ──
const AVATAR_COLORS = ['#fde68a', '#bfdbfe', '#fbcfe8', '#bbf7d0', '#ddd6fe', '#fed7aa', '#a5f3fc', '#e5e7eb', '#fecaca', '#c7d2fe'];
export const users = NAMES.map((userNm, i) => ({
  id: i + 1,
  userId: `user${i + 1}@example.com`,
  userNm,
  userAge: 22 + (i * 3) % 15,
  authName: 'ROLE_USER',
  bio: i === 0 ? '미니멀한 데일리룩을 좋아합니다.' : pick(['', '오늘의 코디 기록', '아우터 수집 중', '스니커즈 좋아해요'], i),
  profileImgNm: placeholderImg(userNm.charAt(0), pick(AVATAR_COLORS, i), '#374151', 120, 120),
}));
export const me = users[0];

// ── 스타일 게시글 ───────────────────────────────────────
const POST_TITLES = ['오늘의 출근룩', '주말 카페 코디', '가을 레이어드', '올블랙 데일리', '셔츠 하나로 끝', '첫 코트 개시', '데님 온 데님', '여행 갈 때 입은 옷'];
const POST_CONTENTS = ['편하면서도 깔끔하게 입고 싶을 때 자주 꺼내는 조합이에요.', '핏이 너무 좋아서 같은 제품 색만 다르게 하나 더 샀어요.', '사이즈는 평소보다 한 치수 크게 입었습니다.', '날씨 쌀쌀해져서 꺼낸 아우터. 보온성 좋아요.'];
export const posts = [];
for (let i = 0; i < 24; i += 1) {
  const user = pick(users, i % 7);
  const tagged = [pick(products, i * 3), pick(products, i * 3 + 7)].filter((p, idx, arr) => arr.indexOf(p) === idx);
  posts.push({
    id: i + 1,
    title: pick(POST_TITLES, i),
    content: pick(POST_CONTENTS, i),
    userId: user.id,
    userNm: user.userNm,
    profileImgNm: user.profileImgNm,
    images: [0, 1].slice(0, i % 3 === 0 ? 2 : 1).map((k) => ({
      id: i * 10 + k, imgPath: postIllust(i, pick(PALETTE, i + k)), imgNm: `post${i}-${k}.png`, imgOriginNm: `post${i}-${k}.png`,
    })),
    products: tagged.map((p) => ({ id: p.id, productNm: p.productNm, productPrice: p.productPrice, category: p.category, brandNm: p.brandNm })),
    likeCount: randInt(0, 120),
    commentCount: 0,
    liked: i % 4 === 0,
    createdAt: daysAgo(i * 2 + 1),
    updatedAt: null,
  });
}

export const comments = [];
posts.forEach((post, pi) => {
  const count = pi % 5 === 4 ? 0 : randInt(1, 6);
  for (let c = 0; c < count; c += 1) {
    const user = pick(users, pi + c + 1);
    comments.push({ id: comments.length + 1, postId: post.id, userId: user.id, userNm: user.userNm,
      content: pick(['코디 정보 감사해요!', '핏 너무 예뻐요', '이거 사이즈 뭐 입으셨어요?', '저도 같은 거 샀는데 잘 어울리네요', '색감 최고'], c + pi), createdAt: daysAgo(pi * 2), updatedAt: null });
  }
  post.commentCount = count;
});

// ── 팔로우 ───────────────────────────────────────────────
export const follows = { followers: users.slice(1, 7).map((u) => u.id), followings: users.slice(2, 6).map((u) => u.id) };

// ── 내 주문 (ResponseUserOrderDto) ──────────────────────────
export const myOrders = [0, 1, 2, 3, 4, 5].map((i) => {
  const product = pick(products, i * 4 + 1);
  const status = ['PAYMENT_COMPLETE', 'SHIPPING', 'DELIVERED', 'DELIVERED', 'DELIVERED', 'CANCELLED'][i];
  const quantity = (i % 2) + 1;
  const totalPrice = product.productPrice * quantity;
  const usedPoint = i === 2 ? 3000 : 0;
  const couponDiscount = i === 3 ? 5000 : 0;
  const actualPayment = totalPrice - usedPoint - couponDiscount;
  return {
    orderId: 9000 + i,
    tossOrderId: `MOCK-ORDER-${9000 + i}`,
    productId: product.id,
    productNm: product.productNm,
    productEnNm: product.productEnNm,
    brandNm: product.brandNm,
    productImgPath: product.images[0].imgPath,
    quantity,
    totalPrice,
    usedPoint,
    couponDiscount,
    earnedPoint: Math.floor(actualPayment * 0.01),
    actualPayment,
    status,
    orderDate: daysAgo(i * 6 + 1),
    sizeNm: product.sizes[0]?.sizeNm || null,
    trackingNumber: status === 'SHIPPING' || status === 'DELIVERED' ? `5681${String(i).padStart(8, '0')}` : null,
    deliveredDate: status === 'DELIVERED' ? daysAgo(i * 6 - 2 > 0 ? i * 6 - 2 : 0) : null,
    recipientName: me.userNm,
    recipientPhone: '010-1234-5678',
    shippingAddress: '서울 성동구 왕십리로 12 101동 1001호',
    reviewWritten: i === 3,
  };
});

// ── 포인트 / 쿠폰 / 배송지 / 위시리스트 ─────────────────────
export const myPoint = 12500;
export const pointHistory = [
  { id: 5, amount: 1290, balanceAfter: 12500, description: '구매 적립', createdAt: daysAgo(3) },
  { id: 4, amount: -3000, balanceAfter: 11210, description: '주문 사용', createdAt: daysAgo(13) },
  { id: 3, amount: 2000, balanceAfter: 14210, description: '리뷰 작성 적립', createdAt: daysAgo(20) },
  { id: 2, amount: 2210, balanceAfter: 12210, description: '구매 적립', createdAt: daysAgo(31) },
  { id: 1, amount: 10000, balanceAfter: 10000, description: '신규 가입 적립', createdAt: daysAgo(60) },
];

export const myCoupons = [
  { userCouponId: 1, couponName: '신규 가입 쿠폰', couponCode: 'WELCOME5000', discountType: 'FIXED', discountValue: 5000, minOrderPrice: 30000, maxDiscountPrice: 0, isUsed: false, issuedAt: daysAgo(60), expiredAt: dateOffset(120), targetCategoryIds: [], targetBrandIds: [] },
  { userCouponId: 2, couponName: '윈터 10% 할인', couponCode: 'WINTER10', discountType: 'PERCENT', discountValue: 10, minOrderPrice: 50000, maxDiscountPrice: 20000, isUsed: false, issuedAt: daysAgo(5), expiredAt: dateOffset(20), targetCategoryIds: [3], targetBrandIds: [] },
  { userCouponId: 3, couponName: '가을 시즌 쿠폰', couponCode: 'AUTUMN3000', discountType: 'FIXED', discountValue: 3000, minOrderPrice: 20000, maxDiscountPrice: 0, isUsed: true, issuedAt: daysAgo(80), expiredAt: dateOffset(-30), targetCategoryIds: [], targetBrandIds: [] },
];

export const addresses = [
  { id: 1, recipientName: me.userNm, recipientPhone: '010-1234-5678', zipCode: '04751', baseAddress: '서울 성동구 왕십리로 12', detailAddress: '101동 1001호', isDefault: true },
  { id: 2, recipientName: me.userNm, recipientPhone: '010-1234-5678', zipCode: '04050', baseAddress: '서울 마포구 양화로 45', detailAddress: '3층 회사', isDefault: false },
];

export const wishlist = [2, 5, 9, 14, 21].map((pid, i) => {
  const p = products[pid - 1];
  return { wishlistId: i + 1, productId: p.id, productNm: p.productNm, productPrice: p.productPrice, brandNm: p.brandNm, imgPath: p.images[0].imgPath };
});

// ── 알림 ─────────────────────────────────────────────────
export const notifications = [
  { id: 1, type: 'LIKE', message: `${users[1].userNm}님이 회원님의 게시글을 좋아합니다.`, postId: 1, read: false, createdAt: daysAgo(0, 10), senderNm: users[1].userNm, senderProfileImg: users[1].profileImgNm },
  { id: 2, type: 'COMMENT', message: `${users[2].userNm}님이 댓글을 남겼습니다: 핏 너무 예뻐요`, postId: 1, read: false, createdAt: daysAgo(1, 18), senderNm: users[2].userNm, senderProfileImg: users[2].profileImgNm },
  { id: 3, type: 'FOLLOW', message: `${users[3].userNm}님이 회원님을 팔로우합니다.`, postId: null, read: true, createdAt: daysAgo(3, 9), senderNm: users[3].userNm, senderProfileImg: users[3].profileImgNm },
];

// ── 추천 / 유사 상품 ─────────────────────────────────────
const avgRatingOf = (productId) => {
  const list = reviews.filter((r) => r.productId === productId);
  return list.length ? Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10 : 0;
};
export const toRecommend = (p, reason) => ({
  productId: p.id, productNm: p.productNm, productCode: p.productCode, productPrice: p.productPrice, category: p.category,
  brandNm: p.brandNm, imgPath: p.images[0].imgPath, orderCount: p.orderCount, reviewCount: p.reviewCount, avgRating: avgRatingOf(p.id), reason,
});
export const toSimilar = (p, similarity) => ({
  productId: p.id, productNm: p.productNm, productCode: p.productCode, productPrice: p.productPrice, category: p.category,
  brandNm: p.brandNm, imgPath: p.images[0].imgPath, similarity,
});
