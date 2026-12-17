import api from '../api';

// 알림 목록 조회
// 요청: 없음
// 응답: [{ id, type, message, postId, read, createdAt, senderNm, senderProfileImg }]
export const getNotifications = () => api.get('/api/usr/notification/list');

// 읽지 않은 알림 수
// 요청: 없음
// 응답: { unreadCount }
export const getUnreadCount = () => api.get('/api/usr/notification/unread-count');

// 전체 읽음 처리
// 요청: 없음
// 응답: 없음
export const markAllRead = () => api.patch('/api/usr/notification/read-all');

// 단건 읽음 처리
// 요청: path id
// 응답: 없음
export const markRead = (id) => api.patch(`/api/usr/notification/read/${id}`);

// SSE 구독 (EventSource - 쿠키 인증 자동 포함)
// 요청: 없음
// 응답(SSE 이벤트): connect "connected" (연결 직후 1회)
//                   notification { id, type, message, postId, read, createdAt, senderNm, senderProfileImg }
// ※ REACT_APP_API_URL 없이 상대경로로 접속합니다.
export const subscribeNotification = (onMessage) => {
    const eventSource = new EventSource('/api/usr/notification/subscribe', { withCredentials: true });
    eventSource.addEventListener('notification', (e) => {
        try {
            onMessage(JSON.parse(e.data));
        } catch (_) {}
    });
    eventSource.onerror = () => eventSource.close();
    return eventSource;
};
