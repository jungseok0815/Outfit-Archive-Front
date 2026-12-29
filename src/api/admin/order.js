import api from '../api';

// 주문 목록 조회
// 요청: ?keyword, page, size, brandId(선택, PARTNER는 무시되고 서버가 자기 브랜드로 고정)
// 응답: Page<{ id, userId, userNm, productNm, productImgPath, quantity, totalPrice, usedPoint,
//              couponDiscount, actualPayment, status, orderDate, shippingAddress,
//              recipientName, recipientPhone, trackingNumber, sizeNm }>
//   status: PENDING | PAYING | PAYMENT_FAILED | PAYMENT_COMPLETE | SHIPPING | DELIVERED | CANCELLED
export const ListOrder = (keyword = '', page = 0, size = 50, brandId = null) => {
    const params = { keyword, page, size };
    if (brandId) params.brandId = brandId;
    return api.get('/api/admin/order/list', { params });
}

// 주문 상태 변경 (PARTNER는 자기 브랜드 주문만, 아니면 403)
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

// 주문 삭제 (SUPER_ADMIN, ADMIN만. PARTNER는 403)
// 요청: ?id
// 응답: 없음
export const DeleteOrder = (orderId) => {
    return api.delete('/api/admin/order/delete', { params: { id: orderId } });
}
