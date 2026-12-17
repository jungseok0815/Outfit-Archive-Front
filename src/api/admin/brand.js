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

// 브랜드 삭제
// 요청: ?id
// 응답: 없음
export const DeleteBrand = (brandId) => {
    return api.delete('/api/admin/brand/delete', { params: { id: brandId } });
}
