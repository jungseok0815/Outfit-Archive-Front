import api from '../api';

// 주문 생성 (결제 전 주문 등록)
// 요청: { productId, quantity, shippingAddress, recipientName, recipientPhone, usePoint, sizeNm, userCouponId }
// 응답: { orderId, tossOrderId, productNm, productEnNm, brandNm, productImgPath, quantity, totalPrice, usedPoint,
//         couponDiscount, earnedPoint, actualPayment, status, orderDate, sizeNm, trackingNumber, deliveredDate,
//         recipientName, recipientPhone, shippingAddress, reviewWritten }
//   tossOrderId: 결제(Toss) 요청 시 사용하는 주문 번호
export const InsertOrder = (orderForm) =>
    api.post('/api/usr/order', orderForm);

// 내 주문 목록 조회
// 요청: ?page, size
// 응답: Page<{ InsertOrder 응답과 같은 형태 }>
//   status: PENDING | PAYMENT_COMPLETE | SHIPPING | DELIVERED | CANCELLED
export const ListMyOrder = (page = 0, size = 20) => {
    return api.get('/api/usr/order/my', { params: { page, size } });
}
