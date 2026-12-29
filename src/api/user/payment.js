import api from '../api';

// Toss 결제 승인. 같은 요청을 다시 보내도 한 번만 결제된다
// 요청: { paymentKey, orderId(tossOrderId), amount }
// 응답: { orderId, tossOrderId, productNm, quantity, actualPayment, status, ... } (ListMyOrder 항목과 같은 형태)
//   status: PAYMENT_COMPLETE(완료) | PAYING(결과 확인 중 → 잠시 후 같은 요청으로 다시 확인)
export const ConfirmPayment = (confirmDto) =>
    api.post('/api/usr/payment/confirm', confirmDto);

// 주문 취소 + 환불 (결제완료 주문만, 본인 주문만)
// 요청: path orderId(tossOrderId), query cancelReason(취소 사유, 주문에 저장되고 토스에도 전달됨)
// 응답: { status } CANCELLED(취소 완료) | CANCELING(환불 결과 확인 중, 서버가 자동으로 마무리)
export const CancelPayment = (orderId, cancelReason) =>
    api.post(`/api/usr/payment/cancel/${orderId}`, null, { params: { cancelReason } });
