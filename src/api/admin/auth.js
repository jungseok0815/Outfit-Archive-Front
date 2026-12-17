import api from '../api';

// 관리자 전용 로그인 (JWT 쿠키 발급)
// 요청: { memberId, memberPwd }
// 응답: { id, memberId, memberNm, brandId, brandNm, adminRole }
//   adminRole: SUPER_ADMIN | ADMIN | PARTNER (PARTNER일 때만 brandId, brandNm 값이 있음)
export const postAdminLogin = (loginForm) => {
    return api.post("/api/admin/auth/login", loginForm);
}

// 관리자/협력업체 계정 등록
// 요청: { memberId, memberPwd, memberNm, adminRole, brandId }
//   brandId: adminRole이 PARTNER일 때 연결할 브랜드 id
// 응답: 없음 (201)
export const AdminJoin = (joinForm) => {
    return api.post("/api/admin/auth/join", joinForm);
}

// 관리자 목록 조회
// 요청: 없음
// 응답: [{ id, memberId, memberNm, brandId, brandNm, adminRole }]
export const ListAdmin = () => {
    return api.get("/api/admin/auth/membersList");
}

// 관리자 로그아웃 - 서버측 쿠키 삭제 + Redis Refresh Token 삭제
// 요청: 없음
// 응답: 없음
export const AdminLogout = () => {
    return api.post("/api/admin/auth/logout");
}

// 관리자 계정 삭제
// 요청: path id
// 응답: 없음
export const deleteAdmin = (id) => {
  return api.delete(`/api/admin/auth/members/${id}`);
}
