import api from '../api';

// 리뷰를 볼 상품 목록 조회, 인기순 (PARTNER는 서버가 자기 브랜드로 고정)
// 숨긴 상품과, 삭제했지만 리뷰가 남아 있는 상품도 포함
// 요청: ?keyword(상품명, 브랜드명), page, size
// 응답: Page<Product> (형태는 api/user/product.js 참고) + deleted
export const AdminListReviewProduct = (keyword = '', page = 0, size = 10) => {
    return api.get('/api/admin/review/products', { params: { keyword, page, size } });
}

// 상품별 리뷰 목록 조회 (PARTNER는 자기 브랜드 상품만, 아니면 403)
// 요청: path productId + ?page, size
// 응답: Page<{ id, orderId, productId, productNm, userId, userNm, rating, content, createdDate, updatedDate, imgPaths[] }>
export const AdminListProductReview = (productId, page = 0, size = 10) => {
    return api.get(`/api/admin/review/product/${productId}`, { params: { page, size } });
}

// 리뷰 삭제 (SUPER_ADMIN, ADMIN만. PARTNER는 403)
// 요청: path reviewId
// 응답: 없음 (204)
export const AdminDeleteReview = (reviewId) => {
    return api.delete(`/api/admin/review/${reviewId}`);
}
