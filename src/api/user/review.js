import api from '../api';

// 후기 작성과 상품별 후기 목록은 api/user/product.js에 있음

// 내가 쓴 후기 목록 조회 (최신순)
// 요청: ?page, size
// 응답: Page<{ id, productId, productNm, brandNm, productImgPath, productVisible, rating, content, createdDate, imgPaths[] }>
//   productVisible: false면 숨기거나 삭제한 상품 (상품 화면으로 이동할 수 없음)
export const ListMyReview = (page = 0, size = 10) =>
    api.get('/api/usr/review/my', { params: { page, size } });

// 후기 수정 (별점과 내용만, 사진은 바꿀 수 없음)
// 요청: path id + { rating, content }
export const UpdateReview = (id, { rating, content }) =>
    api.put(`/api/usr/review/${id}`, { rating, content });

// 후기 삭제
// 요청: path id
// 응답: 없음 (204)
export const DeleteReview = (id) => api.delete(`/api/usr/review/${id}`);
