import api from '../api';

// 주문 목록 조회
// 요청: ?keyword(주문번호, 상품명, 주문자명, 수령인), page, size, brandId(선택, PARTNER는 무시되고 서버가 자기 브랜드로 고정)
//   status(선택): 해당 상태의 주문만 | includeDeleted(선택): 목록에서 삭제한 주문도 포함
// 응답: Page<{ id, userId, userNm, productNm, productImgPath, quantity, totalPrice, usedPoint,
//              couponDiscount, actualPayment, status, orderDate, shippingAddress,
//              recipientName, recipientPhone, trackingNumber, sizeNm, cancelReason(취소한 주문만) }>
//   status: PENDING | PAYING | PAYMENT_FAILED | PAYMENT_COMPLETE | SHIPPING | DELIVERED | CANCELING | CANCELLED
export const ListOrder = (keyword = '', page = 0, size = 50, brandId = null, { status = null, includeDeleted = false } = {}) => {
    const params = { keyword, page, size };
    if (brandId) params.brandId = brandId;
    if (status) params.status = status;
    if (includeDeleted) params.includeDeleted = true;
    return api.get('/api/admin/order/list', { params });
}

// 조건에 맞는 주문 전체 (엑셀용. 1,000건씩 끝까지 조회하고, 조회 중 새 주문이 들어와 겹친 건은 한 번만)
// 응답: 주문 배열
export const ListAllOrders = async (brandId = null, { keyword = '', ...options } = {}) => {
    const orders = new Map();
    let page = 0;
    let last = false;
    while (!last) {
        const { data } = await ListOrder(keyword, page, 1000, brandId, options);
        data.content.forEach(o => orders.set(o.id, o));
        last = data.last;
        page += 1;
    }
    return Array.from(orders.values());
}

// 상태별 주문 수 (삭제한 주문 제외)
// 요청: ?brandId(선택, PARTNER는 서버가 자기 브랜드로 고정)
// 응답: { PAYMENT_COMPLETE: 3, SHIPPING: 1, ... } (0건인 상태는 없음)
export const CountOrderStatus = (brandId = null) => {
    return api.get('/api/admin/order/status-counts', { params: brandId ? { brandId } : {} });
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
// 주문 목록에서만 사라지고 구매 내역·매출·리뷰는 유지. 결제완료·배송중 주문은 409
// 요청: ?id
// 응답: 없음
export const DeleteOrder = (orderId) => {
    return api.delete('/api/admin/order/delete', { params: { id: orderId } });
}
