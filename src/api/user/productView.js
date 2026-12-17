import api from '../api';

// 상품 조회 기록 저장 (추천에 사용)
// 요청: path productId
// 응답: 없음
export const RecordProductView = (productId) => api.post(`/api/usr/product/view/${productId}`);
