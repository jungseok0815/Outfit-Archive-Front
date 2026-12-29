import api from '../api';

// Toss 결제 승인. 같은 요청을 다시 보내도 한 번만 결제된다
// 요청: { paymentKey, orderId(tossOrderId), amount }
// 응답: { orderId, tossOrderId, productNm, quantity, actualPayment, status, ... } (ListMyOrder 항목과 같은 형태)
//   status: PAYMENT_COMPLETE(완료) | PAYING(결과 확인 중 → 잠시 후 같은 요청으로 다시 확인)
export const ConfirmPayment = (confirmDto) =>
    api.post('/api/usr/payment/confirm', confirmDto);

// 결제 취소
// 요청: path orderId + ?cancelReason (없으면 "고객 요청 취소")
// 응답: 없음
// ※ 백엔드는 cancelReason을 쿼리 파라미터로 받는데, 여기서는 body로 보내고 있어 취소 사유가 전달되지 않습니다.
export const CancelPayment = (orderId, cancelReason) =>
    api.post(`/api/usr/payment/cancel/${orderId}`, { cancelReason });
