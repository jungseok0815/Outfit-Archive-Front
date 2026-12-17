import api from '../api';

// 내 배송지 목록 조회
// 요청: 없음
// 응답: [{ id, recipientName, recipientPhone, zipCode, baseAddress, detailAddress, isDefault }]
export const ListAddress = () => api.get('/api/usr/address/list');

// 배송지 등록
// 요청: { recipientName, recipientPhone, zipCode, baseAddress, detailAddress, isDefault }
// 응답: 없음
export const InsertAddress = (dto) => api.post('/api/usr/address/insert', dto);

// 배송지 수정
// 요청: path id + { recipientName, recipientPhone, zipCode, baseAddress, detailAddress }
// 응답: 없음
export const UpdateAddress = (id, dto) => api.put(`/api/usr/address/update/${id}`, dto);

// 배송지 삭제
// 요청: path id
// 응답: 없음
export const DeleteAddress = (id) => api.delete(`/api/usr/address/delete/${id}`);

// 기본 배송지로 설정
// 요청: path id
// 응답: 없음
export const SetDefaultAddress = (id) => api.put(`/api/usr/address/default/${id}`);
