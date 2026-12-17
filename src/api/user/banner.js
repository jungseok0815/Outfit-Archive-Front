import api from '../api';

// 메인 화면 배너 목록 조회 (비로그인 가능)
// 요청: 없음
// 응답: [{ id, title, highlight, description, buttonText, buttonUrl, sortOrder, active, imgPath }]
export const ListBanner = () => api.get('/api/usr/banner/list');
