import axios from "axios";

// src/api 주석 표기법
// 요청: { ... } = JSON body, ?a, b = 쿼리 파라미터, path id = URL 경로 변수, 요청(multipart) = FormData
// 응답: Page<T> = Spring 페이지 응답 { content: T[], totalPages, totalElements, number, size, first, last, ... }
// 응답: 없음 = body 없이 상태 코드만 반환 (괄호 안 숫자가 없으면 200)

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL,
    withCredentials: true,  // 쿠키 처리를 위해 필수
})

if (process.env.NODE_ENV === 'development' && localStorage.getItem('useMock') === 'true') {
    api.defaults.adapter = require('../mocks/mockAdapter').mockAdapter;
}

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const isAdminRequest = error.config?.url?.includes('/api/admin/');
            const hasUser = isAdminRequest
                ? !!localStorage.getItem('adminUser')
                : !!localStorage.getItem('user');

            // 로그인 상태였을 때만 리다이렉트 (세션 만료 처리)
            // 비로그인 상태에서 인증 필요 API 호출 시엔 그냥 에러 반환
            if (hasUser) {
                localStorage.removeItem('user');
                localStorage.removeItem('adminUser');
                window.location.href = isAdminRequest ? '/admin' : '/';
            }
        }
        return Promise.reject(error);
    }
)

export default api;

