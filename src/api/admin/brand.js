import api from '../api';

// 브랜드 목록 조회
// 요청: ?keyword, page, size
// 응답: Page<{ id, brandNm, brandNum, brandLocation, brandDc, imgPath, imgNm, imgOriginNm, bannerImgPath }>
export const ListBrand = (keyword = '', page = 0, size = 100) => {
    return api.get('/api/admin/brand/list', { params: { keyword, page, size } });
}

// 브랜드 등록
// 요청(multipart): { brandNm, brandNum, brandLocation, brandDc, brandImg(파일), brandBannerImg(파일) }
// 응답: 없음 (201)
export const InsertBrand = (insertForm) => {
    return api.post("/api/admin/brand/insert", insertForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 브랜드 수정 (이미지 파일을 보내지 않으면 기존 이미지 유지)
// 요청(multipart): { id, brandNm, brandNum, brandLocation, brandDc, brandImg(파일), brandBannerImg(파일) }
// 응답: 없음
export const UpdateBrand = (updateForm) => {
    return api.put("/api/admin/brand/update", updateForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 내 브랜드 조회 (PARTNER 전용, 브랜드는 서버가 로그인 정보로 정함)
// 요청: 없음
// 응답: { id, brandNm, brandNum, brandLocation, brandDc, imgPath, imgNm, imgOriginNm, bannerImgPath }
export const GetMyBrand = () => {
    return api.get('/api/admin/brand/me');
}

// 내 브랜드 수정 (PARTNER 전용, 브랜드명은 바꿀 수 없음)
// 요청(multipart): { brandNum, brandLocation, brandDc, brandImg(파일), brandBannerImg(파일) }
//   보내지 않은 항목은 기존 값 유지, 빈 문자열을 보내면 지워짐
// 응답: 없음
export const UpdateMyBrand = (updateForm) => {
    return api.put('/api/admin/brand/me', updateForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 브랜드 삭제 (실제로는 브랜드와 소속 상품의 DEL_YN만 Y로 변경. 주문·리뷰·매출은 유지)
// 결제완료·배송중이거나 결제·취소 처리 중인 주문이 있으면 409 (이유는 msg)
// 요청: ?id
// 응답: 없음
export const DeleteBrand = (brandId) => {
    return api.delete('/api/admin/brand/delete', { params: { id: brandId } });
}
