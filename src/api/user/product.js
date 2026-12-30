import api from '../api';

// 아래 상품 API의 응답 Product 형태:
// { id, productNm, productEnNm, productCode, productPrice, productQuantity, brandId, brandNm,
//   category: { id, name, korName, engName, defaultSizes, active },
//   images: [{ id, imgPath, imgNm, imgOriginNm }], sizes: [{ id, sizeNm, quantity }],
//   reviewCount, orderCount, hidden }

// 상품 목록 조회 (비로그인 가능)
// 요청: ?keyword, category, page, size, brandId, sortBy
//   category: 카테고리 이름 (TOP, BOTTOM ...)
//   sortBy: popular(기본값) | latest | priceAsc | priceDesc
// 응답: Page<Product>
export const ListProduct = (keyword = '', category = null, page = 0, size = 12, brandId = null, sortBy = 'popular') => {
    const params = { keyword, page, size, sortBy };
    if (category) params.category = category;
    if (brandId) params.brandId = brandId;
    return api.get('/api/usr/product/list', { params });
}

// 쇼핑 탭에 보여줄 카테고리 (비로그인 가능, 노출 중인 상품이 있는 것만)
// 요청: ?brandId(선택, 그 브랜드 상품 기준)
// 응답: [{ name, korName }]  name은 ListProduct의 category 값
export const ListShopCategory = (brandId = null) => {
    return api.get('/api/usr/product/categories', { params: brandId ? { brandId } : {} });
}

// 상품 상세 조회 (비로그인 가능)
// 요청: path id
// 응답: Product
export const GetProduct = (id) => {
    return api.get(`/api/usr/product/${id}`);
}

// 상품 리뷰 목록 조회 (비로그인 가능)
// 요청: path productId + ?page, size
// 응답: Page<{ id, orderId, productId, productNm, userId, userNm, rating, content, createdDate, updatedDate, imgPaths[] }>
export const ListProductReview = (productId, page = 0, size = 10) => {
    return api.get(`/api/usr/review/product/${productId}`, { params: { page, size } });
}

// 리뷰 작성 (배송 완료된 주문만 가능)
// 요청(multipart): { orderId, rating, content, images(파일, 여러 개) }
// 응답: { id, orderId, productId, productNm, userId, userNm, rating, content, createdDate, updatedDate, imgPaths[] }
export const InsertProductReview = (reviewDto) => {
    const formData = new FormData();
    formData.append('orderId', reviewDto.orderId);
    formData.append('rating', reviewDto.rating);
    formData.append('content', reviewDto.content);
    if (reviewDto.images) {
        reviewDto.images.forEach(img => formData.append('images', img));
    }
    return api.post('/api/usr/review', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}
