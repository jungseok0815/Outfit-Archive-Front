import api from '../api';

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
