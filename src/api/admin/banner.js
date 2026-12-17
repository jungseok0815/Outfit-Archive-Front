import api from '../api';

// 배너 목록 조회 (비활성 배너 포함)
// 요청: 없음
// 응답: [{ id, title, highlight, description, buttonText, buttonUrl, sortOrder, active, imgPath }]
export const ListBanner = () => api.get('/api/admin/banner/list');

// 배너 등록
// 요청(multipart): { title, highlight, description, buttonText, buttonUrl, sortOrder, active, image(파일) }
// 응답: 없음 (201)
export const InsertBanner = (data, image) => {
    const form = new FormData();
    form.append('title', data.title);
    form.append('highlight', data.highlight || '');
    form.append('description', data.description || '');
    form.append('buttonText', data.buttonText || '');
    form.append('buttonUrl', data.buttonUrl || '');
    form.append('sortOrder', data.sortOrder);
    form.append('active', data.active);
    if (image) form.append('image', image);
    return api.post('/api/admin/banner/insert', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

// 배너 수정 (image를 보내지 않으면 기존 이미지 유지)
// 요청(multipart): { id, title, highlight, description, buttonText, buttonUrl, sortOrder, active, image(파일) }
// 응답: 없음
export const UpdateBanner = (data, image) => {
    const form = new FormData();
    form.append('id', data.id);
    form.append('title', data.title);
    form.append('highlight', data.highlight || '');
    form.append('description', data.description || '');
    form.append('buttonText', data.buttonText || '');
    form.append('buttonUrl', data.buttonUrl || '');
    form.append('sortOrder', data.sortOrder);
    form.append('active', data.active);
    if (image) form.append('image', image);
    return api.put('/api/admin/banner/update', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

// 배너 삭제
// 요청: ?id
// 응답: 없음
export const DeleteBanner = (id) => api.delete('/api/admin/banner/delete', { params: { id } });
