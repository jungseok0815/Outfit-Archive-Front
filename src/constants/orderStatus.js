// 주문 상태 상수 (백엔드 OrderStatus enum과 값이 같아야 함)
// ※ 백엔드에는 PENDING(결제 대기)도 있지만 관리자 화면에서는 결제 이후 주문만 다룹니다.
export const ORDER_STATUS = {
  PAYMENT_COMPLETE: 'PAYMENT_COMPLETE',
  SHIPPING: 'SHIPPING',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
};

// 상태별 화면 표시 이름과 색상
export const ORDER_STATUS_INFO = {
  [ORDER_STATUS.PAYMENT_COMPLETE]: { label: '결제완료', color: '#6c5ce7' },
  [ORDER_STATUS.SHIPPING]: { label: '배송중', color: '#3498db' },
  [ORDER_STATUS.DELIVERED]: { label: '배송완료', color: '#27ae60' },
  [ORDER_STATUS.CANCELLED]: { label: '취소', color: '#e74c3c' },
};

// 처리 중이거나 결제되지 않은 주문의 표시 이름 (관리자가 처리할 수 없는 상태라 위 목록과 분리)
const OTHER_STATUS_LABEL = { CANCELING: '취소처리중', PENDING: '결제대기', PAYING: '결제확인중', PAYMENT_FAILED: '결제실패' };

export const getOrderStatusInfo = (status) =>
  ORDER_STATUS_INFO[status] || { label: OTHER_STATUS_LABEL[status] || status, color: '#999' };

// 배송 진행 순서 (취소 제외)
export const ORDER_STATUS_FLOW = [ORDER_STATUS.PAYMENT_COMPLETE, ORDER_STATUS.SHIPPING, ORDER_STATUS.DELIVERED];
