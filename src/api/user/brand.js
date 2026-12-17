import api from '../api';

// 브랜드 목록 조회 (관리자 API 호출)
// 요청: ?keyword (keyword가 null이면 전체)
// 응답: Page<{ id, brandNm, brandNum, brandLocation, brandDc, imgPath, imgNm, imgOriginNm, bannerImgPath }>
// ※ 사용자 화면에서 /api/admin/... 을 호출합니다. 사용자용은 아래 ListUserBrand를 쓰는 것이 맞습니다.
export const ListBrand = (keyword) => {
    if (keyword === null) return api.get(`/api/admin/brand/list`);
    return api.get(`/api/admin/brand/list?keyword=${keyword}`);
}

// 사용자용 브랜드 목록 조회 (비로그인 가능)
// 요청: ?keyword, page, size
// 응답: Page<{ id, brandNm, brandNum, brandLocation, brandDc, imgPath, imgNm, imgOriginNm, bannerImgPath }>
export const ListUserBrand = (keyword = '', page = 0, size = 20) =>
    api.get('/api/usr/brand/list', { params: { keyword, page, size } });

// 브랜드 상세 조회 (비로그인 가능)
// 요청: path id
// 응답: { id, brandNm, brandNum, brandLocation, brandDc, imgPath, imgNm, imgOriginNm, bannerImgPath }
export const GetBrand = (id) =>
    api.get(`/api/usr/brand/${id}`);
