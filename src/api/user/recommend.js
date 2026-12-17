import api from '../api';

// 아래 추천 API의 응답 RecommendProduct 형태:
// { productId, productNm, productCode, productPrice, category: { id, name, korName, engName, defaultSizes, active },
//   brandNm, imgPath, orderCount, reviewCount, avgRating, reason }
//   reason: 추천 이유 문구

// 맞춤 추천 - 비로그인: 인기 상품 / 로그인: 조회 기록 기반
// 요청: ?limit
// 응답: [RecommendProduct]
export const RecommendProducts = (limit = 12) => {
    return api.get('/api/recommend/products', { params: { limit } });
}

// 벡터(CLIP) 기반 AI 추천, 관련도 순 페이지네이션
// 요청: ?limit, page
// 응답: [RecommendProduct]
export const RecommendAiProducts = (limit = 12, page = 0) => {
    return api.get('/api/recommend/ai', { params: { limit, page } });
}

// 인기 상품 (로그인 여부 무관)
// 요청: ?limit
// 응답: [RecommendProduct]
export const RecommendPopularProducts = (limit = 8) => {
    return api.get('/api/recommend/popular', { params: { limit } });
}

// 벡터(CLIP) 코사인 유사도 기반 유사 상품
// 요청: ?productId, limit
// 응답: [{ productId, productNm, productCode, productPrice, category, brandNm, imgPath, similarity }]
export const GetSimilarProducts = (productId, limit = 8) => {
    return api.get('/api/usr/product/similar', { params: { productId, limit } });
}
