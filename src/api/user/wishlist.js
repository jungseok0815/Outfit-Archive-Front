import api from '../api';

// 위시리스트 담기/빼기 토글
// 요청: ?productId
// 응답: { wished: boolean }
export const ToggleWishlist = (productId) => api.post('/api/usr/wishlist/toggle', null, { params: { productId } });

// 위시리스트에 담겼는지 확인
// 요청: ?productId
// 응답: { wished: boolean }
export const CheckWishlist = (productId) => api.get('/api/usr/wishlist/status', { params: { productId } });

// 내 위시리스트 조회
// 요청: ?page, size
// 응답: Page<{ wishlistId, productId, productNm, productPrice, brandNm, imgPath }>
export const ListWishlist = (page = 0, size = 20) => api.get('/api/usr/wishlist', { params: { page, size } });

// 위시리스트에 담긴 productId 목록 반환 (최대 1000개를 한 번에 조회)
// 요청: 없음
// 응답: number[] (axios 응답이 아니라 productId 배열을 바로 반환)
export const GetWishlistProductIds = () =>
  ListWishlist(0, 1000).then(res => (res.data.content || []).map(w => w.productId));
