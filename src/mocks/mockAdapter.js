// axios mock adapter: 실제 서버 대신 더미 데이터로 응답 (개발 서버 + mock 모드에서만 사용)
// 켜기:  브라우저 콘솔에서 localStorage.setItem('useMock', 'true'); location.reload();
// 끄기:  localStorage.removeItem('useMock'); location.reload();
// 로그인: 관리자 아이디 super / admin / partner / partner2 (비밀번호는 아무거나)
//         사용자 로그인은 아이디/비밀번호와 상관없이 항상 1번 사용자(김민준)
// ※ 화면 확인용이라 조회만 더미 데이터를 돌려줍니다.
//   등록/수정/삭제 요청은 성공(200)만 응답하고 데이터는 바뀌지 않습니다.
// ※ SSE(EventSource)는 axios를 거치지 않아 mock되지 않습니다 (자동 수집 진행, 알림).
import * as db from './mockData';

const DELAY_MS = 250;

// mock 모드가 켜졌는지 콘솔에서 바로 알 수 있게 표시
console.info('%c[mock] 더미 데이터 모드 사용 중 (끄기: localStorage.removeItem("useMock"); location.reload();)', 'color:#2563eb;font-weight:bold');

// ── 응답 헬퍼 ────────────────────────────────────────────
const ok = (data, status = 200) => ({ status, data });
const fail = (status, msg) => ({ status, data: { msg } });

const toPage = (list, page = 0, size = 10) => {
  const p = Number(page) || 0;
  const s = Number(size) || 10;
  const totalElements = list.length;
  const totalPages = Math.ceil(totalElements / s);
  return {
    content: list.slice(p * s, p * s + s),
    totalElements,
    totalPages,
    number: p,
    size: s,
    first: p === 0,
    last: p >= totalPages - 1,
    empty: totalElements === 0,
  };
};

const includesKw = (value, keyword) => !keyword || String(value || '').toLowerCase().includes(String(keyword).toLowerCase());

// 로그인 요청 body(JSON 문자열)를 객체로 변환
const readBody = (data) => {
  if (typeof data !== 'string') return data || {};
  try { return JSON.parse(data); } catch { return {}; }
};

// 응답용 주문 (mock 내부 필드 제거)
const publicOrder = ({ _brandId, ...order }) => order;

// 사용자 화면용: 숨김 제외 상품, 정렬, 팔로우 사용자 목록
const visibleProducts = () => db.products.filter((p) => !p.hidden);

const sortProducts = (list, sortBy = 'popular') => {
  const sorted = [...list];
  const key = String(sortBy).toLowerCase();
  if (key.includes('asc') || key === 'low') sorted.sort((a, b) => a.productPrice - b.productPrice);
  else if (key.includes('price') || key.includes('desc') || key === 'high') sorted.sort((a, b) => b.productPrice - a.productPrice);
  else if (key.includes('new') || key.includes('latest')) sorted.sort((a, b) => b.id - a.id);
  else if (key.includes('review')) sorted.sort((a, b) => b.reviewCount - a.reviewCount);
  else sorted.sort((a, b) => b.orderCount - a.orderCount);
  return sorted;
};

// category 파라미터: 카테고리 이름(TOP 등) 또는 id 모두 허용
const matchCategory = (product, category) =>
  !category || String(product.category?.id) === String(category) || String(product.category?.name).toLowerCase() === String(category).toLowerCase();

const followUsers = (ids) => ids.map((id) => db.users.find((u) => u.id === id))
  .map(({ id, userId, userNm, profileImgNm }) => ({ id, userId, userNm, profileImgNm }));

// ── 라우트: [method, path 패턴, handler({ params, body, match })] ───
const routes = [
  // 관리자 로그인 (아이디만 맞으면 통과)
  ['post', '/api/admin/auth/login', ({ body }) => {
    const admin = db.admins.find((a) => a.memberId === body.memberId);
    return admin ? ok(admin) : fail(401, 'mock 계정: super / admin / partner / partner2');
  }],

  // 목록 조회
  ['get', '/api/admin/auth/membersList', () => ok(db.admins)],
  ['get', '/api/admin/brand/list', ({ params }) =>
    ok(toPage(db.brands.filter((b) => includesKw(b.brandNm, params.keyword)), params.page, params.size || 100))],
  ['get', '/api/admin/product/list', ({ params }) =>
    ok(toPage(db.products.filter((p) => includesKw(p.productNm, params.keyword) || includesKw(p.productCode, params.keyword)), params.page, params.size || 100))],
  ['get', '/api/usr/product/list', ({ params }) => ok(toPage(
    sortProducts(visibleProducts().filter((p) =>
      (includesKw(p.productNm, params.keyword) || includesKw(p.brandNm, params.keyword))
      && (!params.brandId || String(p.brandId) === String(params.brandId))
      && matchCategory(p, params.category || params.categoryId)), params.sortBy),
    params.page, params.size || 12,
  ))],
  ['get', '/api/admin/order/list', ({ params }) => ok(toPage(
    db.orders
      .filter((o) => !params.brandId || String(o._brandId) === String(params.brandId))
      .filter((o) => !params.keyword || includesKw(o.productNm, params.keyword) || includesKw(o.userNm, params.keyword))
      .map(publicOrder),
    params.page, params.size || 50,
  ))],
  ['get', '/api/admin/review/product/:productId', ({ params, match }) => ok(toPage(
    db.reviews.filter((r) => String(r.productId) === String(match.productId)).sort((a, b) => (a.createdDate < b.createdDate ? 1 : -1)),
    params.page, params.size || 10,
  ))],
  ['get', '/api/admin/banner/list', () => ok([...db.banners].sort((a, b) => a.sortOrder - b.sortOrder))],
  ['get', '/api/admin/coupon/list', () => ok(db.coupons)],
  ['get', '/api/admin/category/list', () => ok(db.categories)],
  ['get', '/api/admin/keyword/list', () => ok(db.keywords)],

  // ══════════ 사용자 화면 ══════════
  // 로그인 (아이디/비밀번호 무관, 항상 1번 사용자)
  ['post', '/api/usr/login', () => ok(db.me)],

  // 배너 / 브랜드
  ['get', '/api/usr/banner/list', () => ok(db.banners.filter((b) => b.active).sort((a, b) => a.sortOrder - b.sortOrder))],
  ['get', '/api/usr/brand/list', ({ params }) =>
    ok(toPage(db.brands.filter((b) => includesKw(b.brandNm, params.keyword)), params.page, params.size || 20))],
  ['get', '/api/usr/brand/:id', ({ match }) => {
    const brand = db.brands.find((b) => String(b.id) === match.id);
    return brand ? ok(brand) : fail(404, '브랜드를 찾을 수 없습니다.');
  }],

  // 상품
  ['get', '/api/usr/product/similar', ({ params }) => ok(
    db.products.filter((p) => !p.hidden && String(p.id) !== String(params.productId)).slice(0, Number(params.limit) || 8)
      .map((p, i) => db.toSimilar(p, Math.round((0.95 - i * 0.04) * 100) / 100)),
  )],
  ['get', '/api/usr/product/:id', ({ match }) => {
    const product = db.products.find((p) => String(p.id) === match.id);
    return product ? ok(product) : fail(404, '상품을 찾을 수 없습니다.');
  }],
  ['get', '/api/usr/review/product/:productId', ({ params, match }) => ok(toPage(
    db.reviews.filter((r) => String(r.productId) === String(match.productId)).sort((a, b) => (a.createdDate < b.createdDate ? 1 : -1)),
    params.page, params.size || 10,
  ))],

  // 추천
  ['get', '/api/recommend/products', ({ params }) =>
    ok(sortProducts(visibleProducts(), 'popular').slice(0, Number(params.limit) || 10).map((p) => db.toRecommend(p, '최근 많이 본 상품과 비슷해요')))],
  ['get', '/api/recommend/popular', ({ params }) =>
    ok(sortProducts(visibleProducts(), 'popular').slice(0, Number(params.limit) || 10).map((p) => db.toRecommend(p, '지금 인기 있는 상품')))],
  ['get', '/api/recommend/ai', ({ params }) => {
    const limit = Number(params.limit) || 15;
    const page = Number(params.page) || 0;
    return ok(visibleProducts().slice().reverse().slice(page * limit, page * limit + limit).map((p) => db.toRecommend(p, 'AI가 고른 취향 저격 상품')));
  }],

  // 스타일 게시글
  ['get', '/api/usr/post/list', ({ params }) => ok(toPage(
    db.posts.filter((p) => includesKw(p.title, params.keyword) || includesKw(p.content, params.keyword)), params.page, params.size || 10,
  ))],
  ['get', '/api/usr/post/search', ({ params }) => ok(toPage(
    db.posts.filter((p) => includesKw(p.title, params.keyword) || p.products.some((pr) => includesKw(pr.brandNm, params.keyword))),
    params.page, params.size || 12,
  ))],
  ['get', '/api/usr/post/my', ({ params }) => ok(toPage(db.posts.filter((p) => p.userId === db.me.id), params.page, params.size || 10))],
  ['get', '/api/usr/post/user/:userId', ({ params, match }) => ok(toPage(db.posts.filter((p) => String(p.userId) === match.userId), params.page, params.size || 100))],
  ['get', '/api/usr/post/product/:productId', ({ params, match }) => ok(toPage(
    db.posts.filter((p) => p.products.some((pr) => String(pr.id) === match.productId)), params.page, params.size || 12,
  ))],
  ['get', '/api/usr/post/like/status', ({ params }) => {
    const post = db.posts.find((p) => String(p.id) === String(params.postId));
    return ok({ liked: post?.liked || false, likeCount: post?.likeCount || 0 });
  }],
  ['get', '/api/usr/post/like/users', () => ok(db.users.slice(1, 6).map((u) => ({ userId: u.id, userNm: u.userNm, profileImgNm: u.profileImgNm })))],
  ['get', '/api/usr/post/comment/list', ({ params }) => ok(toPage(
    db.comments.filter((c) => String(c.postId) === String(params.postId)), params.page, params.size || 10,
  ))],

  // 프로필 / 팔로우
  ['get', '/api/usr/profile/:id', ({ match }) => {
    const user = db.users.find((u) => String(u.id) === match.id);
    if (!user) return fail(404, '사용자를 찾을 수 없습니다.');
    const { authName, ...profile } = user;
    return ok({ ...profile, point: user.id === db.me.id ? db.myPoint : 0, followerCount: db.follows.followers.length,
      followingCount: db.follows.followings.length, postCount: db.posts.filter((p) => p.userId === user.id).length });
  }],
  ['get', '/api/usr/follow/:userId/count', () => ok({ followerCount: db.follows.followers.length, followingCount: db.follows.followings.length })],
  ['get', '/api/usr/follow/:userId/followers', () => ok(followUsers(db.follows.followers))],
  ['get', '/api/usr/follow/:userId/followings', () => ok(followUsers(db.follows.followings))],
  ['get', '/api/usr/follow/:targetId/status', ({ match }) => ok({ following: db.follows.followings.includes(Number(match.targetId)) })],

  // 마이페이지: 주문 / 포인트 / 쿠폰 / 배송지 / 위시리스트
  ['get', '/api/usr/order/my', ({ params }) => ok(toPage(db.myOrders, params.page, params.size || 20))],
  ['get', '/api/usr/point', () => ok({ point: db.myPoint })],
  ['get', '/api/usr/point/history', ({ params }) => ok(toPage(db.pointHistory, params.page, params.size || 20))],
  ['get', '/api/usr/coupon', () => ok(db.myCoupons)],
  ['get', '/api/usr/address/list', () => ok(db.addresses)],
  ['get', '/api/usr/wishlist', ({ params }) => ok(toPage(db.wishlist, params.page, params.size || 20))],
  ['get', '/api/usr/wishlist/status', ({ params }) => ok({ wished: db.wishlist.some((w) => String(w.productId) === String(params.productId)) })],

  // 알림
  ['get', '/api/usr/notification/list', () => ok(db.notifications)],
  ['get', '/api/usr/notification/unread-count', () => ok({ unreadCount: db.notifications.filter((n) => !n.read).length })],
];

// "/api/admin/review/product/:productId" 같은 패턴을 정규식으로 변환
const compiled = routes.map(([method, pattern, handler]) => {
  const keys = [];
  const regex = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, key) => { keys.push(key); return '([^/]+)'; })}$`);
  return { method, regex, keys, handler };
});

const findRoute = (method, path) => {
  for (const route of compiled) {
    if (route.method !== method) continue;
    const m = path.match(route.regex);
    if (m) return { handler: route.handler, match: Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
};

// axios adapter
export const mockAdapter = (config) => new Promise((resolve, reject) => {
  const url = new URL(config.url, 'http://mock.local');
  const params = { ...Object.fromEntries(url.searchParams.entries()), ...(config.params || {}) };
  const method = (config.method || 'get').toLowerCase();
  const route = findRoute(method, url.pathname);

  let result;
  if (route) {
    result = route.handler({ params, body: readBody(config.data), match: route.match });
  } else {
    // 정의되지 않은 조회는 빈 목록, 등록/수정/삭제는 성공 처리만
    if (method === 'get') console.warn('[mock] 정의되지 않은 조회 API → 빈 응답', url.pathname);
    result = ok(method === 'get' ? [] : null);
  }

  const response = { data: result.data, status: result.status, statusText: String(result.status), headers: {}, config, request: {} };
  setTimeout(() => {
    if (result.status >= 400) {
      const error = new Error(`Request failed with status code ${result.status}`);
      error.config = config;
      error.response = response;
      error.isAxiosError = true;
      reject(error);
    } else {
      resolve(response);
    }
  }, DELAY_MS);
});
