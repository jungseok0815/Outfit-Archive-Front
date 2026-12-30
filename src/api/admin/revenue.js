import api from '../api';

// 매출 집계 조회 (건수 제한 없이 DB에서 합산한 결과)
// 요청: ?brandId(선택, PARTNER는 무시되고 서버가 자기 브랜드로 고정)
// 응답: { sales: [{ date('YYYY-MM-DD'), productId, productNm, sizeNm, orderCount, quantity, revenue }],
//         productImages: { [productId]: imgPath }, statusCounts: { [status]: 건수 } }
export const GetSalesSummary = (brandId = null) => {
    return api.get('/api/admin/revenue/summary', { params: brandId ? { brandId } : {} });
}
