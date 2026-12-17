import api from '../api';

// 쿠폰 코드로 쿠폰 발급
// 요청: ?code
// 응답: 없음
export const IssueCoupon = (code) => {
    return api.post('/api/usr/coupon/issue', null, { params: { code } });
};

// 내 쿠폰 목록 조회
// 요청: 없음
// 응답: [{ userCouponId, couponName, couponCode, discountType, discountValue, minOrderPrice, maxDiscountPrice,
//          isUsed, issuedAt, expiredAt, targetCategoryIds[], targetBrandIds[] }]
//   discountType: FIXED(정액) | PERCENT(정률)
export const GetMyCoupons = () => {
    return api.get('/api/usr/coupon');
};
