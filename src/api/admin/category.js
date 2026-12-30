import api from '../api';

// ※ 카테고리는 모든 브랜드가 함께 쓰고, 사이즈만 브랜드마다 따로 정할 수 있습니다
// ※ 권한 (백엔드 AdminAccessGuard에서 강제)
//   - 카테고리 등록 / 수정 / 삭제: SUPER_ADMIN, ADMIN
//   - 브랜드 사이즈 변경: PARTNER만. 브랜드는 서버가 로그인 정보로 채움
//   - 조회: 전체 가능

// 카테고리 목록 조회
// 요청: ?brandId(선택, 사이즈를 볼 브랜드. PARTNER는 무시되고 자기 브랜드로 고정)
// 응답: [{ id, name, korName, engName, defaultSizes, active, baseSizes, customSizes }]
//   defaultSizes: 상품 등록 시 채워지는 사이즈 (브랜드를 지정하면 그 브랜드가 실제로 쓰는 사이즈)
//   baseSizes, customSizes: 브랜드를 지정했을 때만. 관리자가 정한 기본 사이즈 / 브랜드가 따로 정했는지
export const ListCategory = (brandId) => {
    return api.get('/api/admin/category/list', { params: { brandId } });
};

// 카테고리 등록 (같은 name이 있으면 409, 비활성 상태였다면 다시 활성화)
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

// 우리 브랜드가 쓸 사이즈 변경 (이미 등록된 상품의 사이즈와 재고는 그대로)
// 요청: { categoryId, sizes } (sizes를 비우면 기본 사이즈로 되돌림)
// 응답: 없음
export const UpdateCategorySizes = (dto) => {
    return api.put('/api/admin/category/sizes', dto);
};

// 카테고리 삭제 (실제로는 비활성화)
// 요청: ?id
// 응답: 없음
export const DeleteCategory = (id) => {
    return api.delete('/api/admin/category/delete', { params: { id } });
};
