import api from '../api';

// ※ 권한 (백엔드 AdminAccessGuard에서 강제)
//   - 등록 / 수정 / 삭제 / 일괄 등록: PARTNER만 가능. brandId는 서버가 로그인 정보로 채움 (보낸 값은 무시)
//   - 조회 / 숨김: 전체 가능. PARTNER는 자기 브랜드 상품만

// 상품 목록 조회 (숨김 상품 포함)
// 요청: ?keyword, page, size, brandId(선택, PARTNER는 무시되고 자기 브랜드로 고정)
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

// 상품 삭제 (실제로는 DEL_YN만 Y로 변경. 주문과 리뷰는 유지)
// 숨김 처리한 상품만 가능. 결제완료·배송중이거나 결제·취소 처리 중인 주문이 있으면 409 (이유는 msg)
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
// 요청(multipart): { file(zip) }  (브랜드는 로그인한 PARTNER의 브랜드로 등록)
//   엑셀 컬럼: productNm, productCode, productPrice, sizes, category, imageFile
// 응답: { total, registered, failures: [{ rowNumber, productNm, productCode, type, reasons: [문자열] }] }
//   문제가 있는 행만 빼고 등록. type: DATA(엑셀 오류) | IMAGE(이미지 탈락) | ALREADY_REGISTERED(이미 등록된 상품코드)
export const BulkInsertProduct = (zipFile) => {
    const form = new FormData();
    form.append('file', zipFile);
    return api.post('/api/admin/product/bulk', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
}
