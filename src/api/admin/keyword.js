import api from '../api';

// ※ 백엔드 main 브랜치에는 /api/admin/keyword 컨트롤러가 없습니다 (develop 브랜치에만 있음).

// 상품 자동 수집용 키워드 목록 조회
// 요청: 없음
// 응답: [{ id, keyword, categoryId, categoryName, active, createdAt }]
export const ListKeyword = () => {
    return api.get('/api/admin/keyword/list');
};

// 키워드 등록
// 요청: { keyword, categoryId }
// 응답: 없음 (201)
export const InsertKeyword = (dto) => {
    return api.post('/api/admin/keyword/insert', dto);
};

// 키워드 삭제
// 요청: ?id
// 응답: 없음
export const DeleteKeyword = (id) => {
    return api.delete('/api/admin/keyword/delete', { params: { id } });
};
