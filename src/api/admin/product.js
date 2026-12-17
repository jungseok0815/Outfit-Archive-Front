import api from '../api';

// 상품 목록 조회 (숨김 상품 포함)
// 요청: ?keyword, page, size
// 응답: Page<{ id, productNm, productEnNm, productCode, productPrice, productQuantity, brandId, brandNm,
//              category: { id, name, korName, engName, defaultSizes, active },
//              images: [{ id, imgPath, imgNm, imgOriginNm }], sizes: [{ id, sizeNm, quantity }],
//              reviewCount, orderCount, hidden }>
export const ListProduct = (keyword = '', page = 0, size = 100) => {
    return api.get('/api/admin/product/list', { params: { keyword, page, size } });
}

// 상품 등록
// 요청(multipart): { productNm, productEnNm, productCode, productPrice, productQuantity, brandId, categoryId,
//                    image(파일, 여러 개), sizesJson }
//   sizesJson: JSON 문자열 '[{ "sizeNm": "M", "quantity": 10 }, ...]'
// 응답: 없음 (201)
export const InsertProduct = (insertForm) => {
    return api.post("/api/admin/product/insert", insertForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 상품 수정
// 요청(multipart): { id, productNm, productEnNm, productCode, productPrice, productQuantity, brandId, categoryId,
//                    image(새로 추가할 파일), deleteImageIds(삭제할 이미지 id), sizesJson }
// 응답: 없음
export const UpdateProduct = (updateForm) => {
    return api.put("/api/admin/product/update", updateForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 상품 삭제
// 요청: ?id
// 응답: 없음
export const DeleteProduct = (productId) => {
    return api.delete('/api/admin/product/delete', { params: { id: productId } });
}

// 상품 숨김/노출 토글
// 요청: ?id
// 응답: boolean (변경 후 hidden 값)
export const HideProduct = (productId) => {
    return api.put('/api/admin/product/hide', null, { params: { id: productId } });
}

// 상품 일괄 등록 (엑셀 + 이미지가 담긴 zip 업로드)
// 요청(multipart): { file(zip) } + ?brandId(선택)
//   엑셀 컬럼: productNm, productCode, productPrice, sizes, category, imageFile
// 응답: 문자열 "N개 상품이 등록되었습니다."
export const BulkInsertProduct = (zipFile, brandId = null) => {
    const form = new FormData();
    form.append('file', zipFile);
    const params = brandId ? { brandId } : {};
    return api.post('/api/admin/product/bulk', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        params,
    });
}

// 브랜드/키워드 기준 상품 자동 수집
// 요청: { brandIds: number[], keywordIds: number[] }
// 응답: -
// ※ 현재 사용처가 없고, 백엔드에도 POST /api/admin/product/collect 엔드포인트가 없습니다.
//   실제 수집은 AutoCollectModal에서 SSE(GET /api/admin/product/collect/stream)로 호출하며,
//   이 엔드포인트도 백엔드 develop 브랜치에만 있습니다.
//   SSE 요청: ?brandIds=1&brandIds=2&keywordIds=3
//   SSE 이벤트: progress { message, saved, skipped, current, total } / complete { saved, skipped } / error
export const CollectProducts = (brandIds, keywordIds) => {
    return api.post('/api/admin/product/collect', { brandIds, keywordIds });
}
