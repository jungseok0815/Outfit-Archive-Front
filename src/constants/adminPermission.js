import { ADMIN_ROLE } from './adminRole';

const { SUPER_ADMIN, ADMIN, PARTNER } = ADMIN_ROLE;

// 관리자 기능별 권한 (버튼을 보여줄지 판단할 때 사용)
// - 메뉴 단위 권한은 pages/admin/adminMenu.js 의 roles
// - 여기서 숨기는 것은 화면 표시용이고, 실제 차단은 백엔드 AdminAccessGuard 에서 합니다.
//   (PARTNER는 서버에서도 자기 브랜드 데이터만 조회·수정할 수 있습니다)
export const PERMISSION = {
  PRODUCT_WRITE: 'product.write',   // 상품 등록 / 수정 / 삭제 / ZIP 일괄 등록
  PRODUCT_HIDE: 'product.hide',     // 상품 숨김 / 노출
  CATEGORY_WRITE: 'category.write', // 카테고리 등록 / 수정 / 삭제
  CATEGORY_SIZE: 'category.size',   // 우리 브랜드가 쓸 사이즈 변경
  ORDER_UPDATE: 'order.update',     // 주문 상태 변경 / 송장 등록
  ORDER_DELETE: 'order.delete',     // 주문 삭제
  REVIEW_DELETE: 'review.delete',   // 리뷰 삭제
};

const PERMISSION_ROLES = {
  [PERMISSION.PRODUCT_WRITE]: [PARTNER],
  [PERMISSION.PRODUCT_HIDE]: [SUPER_ADMIN, ADMIN, PARTNER],
  [PERMISSION.CATEGORY_WRITE]: [SUPER_ADMIN, ADMIN],
  [PERMISSION.CATEGORY_SIZE]: [PARTNER],
  [PERMISSION.ORDER_UPDATE]: [SUPER_ADMIN, ADMIN, PARTNER],
  [PERMISSION.ORDER_DELETE]: [SUPER_ADMIN, ADMIN],
  [PERMISSION.REVIEW_DELETE]: [SUPER_ADMIN, ADMIN],
};

/**
 * 로그인한 관리자가 해당 기능을 쓸 수 있는지
 * 예) can(user, PERMISSION.ORDER_DELETE)
 */
export const can = (user, permission) =>
  (PERMISSION_ROLES[permission] || []).includes(user?.adminRole);
