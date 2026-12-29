import api from '../api';

// 주문 목록 조회
// 요청: ?keyword, page, size, brandId(선택, PARTNER는 무시되고 서버가 자기 브랜드로 고정)
// 응답: Page<{ id, userId, userNm, productNm, productImgPath, quantity, totalPrice, usedPoint,
//              couponDiscount, actualPayment, status, orderDate, shippingAddress,
//              recipientName, recipientPhone, trackingNumber, sizeNm, cancelReason(취소한 주문만) }>
//   status: PENDING | PAYING | PAYMENT_FAILED | PAYMENT_COMPLETE | SHIPPING | DELIVERED | CANCELING | CANCELLED
export const ListOrder = (keyword = '', page = 0, size = 50, brandId = null) => {
    const params = { keyword, page, size };
    if (brandId) params.brandId = brandId;
    return api.get('/api/admin/order/list', { params });
}

// 배송완료 처리 (배송중 주문만. 배송중은 RegisterShipping, 취소는 CancelOrder 사용. PARTNER는 자기 브랜드 주문만, 아니면 403)
// 요청: { id, status }
// 응답: 없음
export const UpdateOrderStatus = (statusForm) => {
    return api.put("/api/admin/order/status", statusForm);
}

// 송장번호 등록 (PARTNER는 자기 브랜드 주문만, 아니면 403)
// 요청: { id, trackingNumber }
// 응답: 없음
export const RegisterShipping = (shippingForm) => {
    return api.put("/api/admin/order/shipping", shippingForm);
}

// 주문 취소 + 환불 (결제완료 주문만. PARTNER는 자기 브랜드 주문만, 아니면 403)
// 요청: ?id
// 응답: { status } CANCELLED(취소 완료) | CANCELING(환불 결과 확인 중, 서버가 자동으로 마무리)
export const CancelOrder = (orderId) => {
    return api.post('/api/admin/order/cancel', null, { params: { id: orderId } });
}

// 주문 삭제 (SUPER_ADMIN, ADMIN만. PARTNER는 403)
// 요청: ?id
// 응답: 없음
export const DeleteOrder = (orderId) => {
    return api.delete('/api/admin/order/delete', { params: { id: orderId } });
}
