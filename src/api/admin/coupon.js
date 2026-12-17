import api from '../api';

// 쿠폰 목록 조회
// 요청: 없음
// 응답: [{ id, code, name, discountType, discountValue, minOrderPrice, maxDiscountPrice,
//          totalQuantity, issuedCount, startAt, endAt, targetCategoryIds[], targetBrandIds[] }]
//   discountType: FIXED(정액) | PERCENT(정률)
export const ListCoupon = () => {
    return api.get('/api/admin/coupon/list');
};

// 쿠폰 생성
// 요청: { code, name, discountType, discountValue, minOrderPrice, maxDiscountPrice,
//         totalQuantity, startAt, endAt, targetCategoryIds[], targetBrandIds[] }
// 응답: 없음
export const CreateCoupon = (dto) => {
    return api.post('/api/admin/coupon', dto);
};

// 쿠폰 수정 (code는 수정 불가)
// 요청: path id + { name, discountType, discountValue, minOrderPrice, maxDiscountPrice,
//                   totalQuantity, startAt, endAt, targetCategoryIds[], targetBrandIds[] }
// 응답: 없음
export const UpdateCoupon = (id, dto) => {
    return api.put(`/api/admin/coupon/${id}`, dto);
};

// 쿠폰 삭제
// 요청: path id
// 응답: 없음
export const DeleteCoupon = (id) => {
    return api.delete(`/api/admin/coupon/${id}`);
};
