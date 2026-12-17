import api from '../api';

// 카테고리 목록 조회
// 요청: 없음
// 응답: [{ id, name, korName, engName, defaultSizes, active }]
//   defaultSizes: 기본 사이즈 문자열 (상품 등록 시 사이즈 기본값으로 사용)
export const ListCategory = () => {
    return api.get('/api/admin/category/list');
};

// 카테고리 등록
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

// 카테고리 삭제
// 요청: ?id
// 응답: 없음
export const DeleteCategory = (id) => {
    return api.delete('/api/admin/category/delete', { params: { id } });
};
