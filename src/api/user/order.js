import api from '../api';

// 주문 접수 (결제 전 주문 등록). 접수만 된 상태이므로 GetOrderResult로 결과를 확인한 뒤 결제창을 띄운다
// 요청: { productId, quantity, shippingAddress, recipientName, recipientPhone, usePoint, sizeNm, userCouponId }
// 응답(202): { tossOrderId }  tossOrderId: 결과 조회와 결제(Toss) 요청에 사용하는 주문 번호
export const InsertOrder = (orderForm) =>
    api.post('/api/usr/order', orderForm);

// 접수한 주문의 처리 결과 조회
// 요청: path tossOrderId
// 응답: { status, message }  status: PENDING(처리 전) | SUCCESS | FAILED(message에 이유)
export const GetOrderResult = (tossOrderId) =>
    api.get(`/api/usr/order/result/${tossOrderId}`);

// 내 주문 목록 조회
// 요청: ?page, size
// 응답: Page<{ orderId, tossOrderId, productNm, productEnNm, brandNm, productImgPath, quantity, totalPrice, usedPoint,
//         couponDiscount, earnedPoint, actualPayment, status, orderDate, sizeNm, trackingNumber, deliveredDate,
//         recipientName, recipientPhone, shippingAddress, reviewWritten }>
//   status: PAYING(결제 확인 중) | PAYMENT_COMPLETE | SHIPPING | DELIVERED | CANCELLED
export const ListMyOrder = (page = 0, size = 20) => {
    return api.get('/api/usr/order/my', { params: { page, size } });
}
