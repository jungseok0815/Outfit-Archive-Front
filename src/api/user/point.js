import api from '../api';

// 내 포인트 잔액 조회
// 요청: 없음
// 응답: { point }
export const GetPoint = () =>
    api.get('/api/usr/point');

// 포인트 적립/사용 내역 조회
// 요청: ?page, size
// 응답: Page<{ id, amount, balanceAfter, description, createdAt }>
//   amount: 적립이면 양수, 사용이면 음수
export const GetPointHistory = (page = 0, size = 20) =>
    api.get('/api/usr/point/history', { params: { page, size } });
