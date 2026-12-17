import api from '../api';

// Toss 결제 승인
// 요청: { paymentKey, orderId(tossOrderId), amount }
// 응답: 없음
export const ConfirmPayment = (confirmDto) =>
    api.post('/api/usr/payment/confirm', confirmDto);

// PG 없이 직접 결제 완료 처리
// 요청: ?orderId(tossOrderId)
// 응답: { orderId, tossOrderId, productNm, ..., status, reviewWritten } (InsertOrder 응답과 같은 형태)
export const DirectCompleteOrder = (tossOrderId) =>
    api.post('/api/usr/payment/direct-complete', null, { params: { orderId: tossOrderId } });

// 결제 취소
// 요청: path orderId + ?cancelReason (없으면 "고객 요청 취소")
// 응답: 없음
// ※ 백엔드는 cancelReason을 쿼리 파라미터로 받는데, 여기서는 body로 보내고 있어 취소 사유가 전달되지 않습니다.
export const CancelPayment = (orderId, cancelReason) =>
    api.post(`/api/usr/payment/cancel/${orderId}`, { cancelReason });
