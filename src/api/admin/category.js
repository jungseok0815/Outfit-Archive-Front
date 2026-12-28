import api from '../api';

// ※ 카테고리는 브랜드마다 따로 가집니다 (공통 카테고리 없음)
// ※ 권한 (백엔드 AdminAccessGuard에서 강제)
//   - 등록 / 수정 / 삭제: PARTNER만 가능. 브랜드는 서버가 로그인 정보로 채움
//   - 조회: 전체 가능. PARTNER는 자기 브랜드 카테고리만

// 카테고리 목록 조회
// 요청: ?brandId(선택, 없으면 전체 브랜드. PARTNER는 무시되고 자기 브랜드로 고정)
// 응답: [{ id, name, korName, engName, defaultSizes, active, brandId, brandNm }]
//   defaultSizes: 기본 사이즈 문자열 (상품 등록 시 사이즈 기본값으로 사용)
export const ListCategory = (brandId) => {
    return api.get('/api/admin/category/list', { params: { brandId } });
};

// 카테고리 등록 (같은 브랜드에 같은 name이 있으면 409, 비활성 상태였다면 다시 활성화)
// 요청: { name, korName, engName, defaultSizes }
// 응답: 없음 (201)
export const InsertCategory = (dto) => {
    return api.post('/api/admin/category/insert', dto);
};

// 카테고리 수정 (name은 수정 불가)
// 요청: { id, korName, engName, defaultSizes }
// 응답: 없음
export const UpdateCategory = (dto) => {
    return api.put('/api/admin/category/update', dto);
};

// 카테고리 삭제 (실제로는 비활성화)
// 요청: ?id
// 응답: 없음
export const DeleteCategory = (id) => {
    return api.delete('/api/admin/category/delete', { params: { id } });
};
