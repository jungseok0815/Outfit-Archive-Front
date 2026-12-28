import api from '../api';

// 일반 사용자 로그인 (JWT 쿠키 발급)
// 요청: { userId, userPwd }
// 응답: { id, userId, userNm, userAge, authName, bio, profileImgNm }
//   authName: ROLE_USER | NOT_REGISTERED
export const postLogin = (loginForm) => {
    return api.post("/api/usr/login", loginForm);
}

// 회원가입
// 요청: { userId(이메일), userPwd(8~16자), userNm(2~20자), userAge(1~120), phone(010 + 숫자 8자리) }
// 응답: { id, userId, userNm, userAge, authName, bio } (201)
//   실패: 400 형식 오류, 409 이미 가입된 이메일 / 전화번호
export const postJoin = (joinForm) => {
    return api.post("/api/usr/join", joinForm);
}

// 프로필 수정 (이름, 나이, 소개. 비밀번호는 재설정 메일로만 변경) - 수정 대상은 서버가 로그인 정보로 정함
// 요청: { userNm, userAge, bio }
// 응답: 없음
export const UpdateUser = (updateForm) => {
    return api.put("/api/usr/update", updateForm);
}

// 유저 프로필 조회
// 요청: path userId
// 응답: { id, userId, userNm, userAge, bio, profileImgNm, point, followerCount, followingCount, postCount }
export const GetUserProfile = (userId) => {
    return api.get(`/api/usr/profile/${userId}`);
}

// 로그아웃 - 서버측 쿠키 삭제 + Redis Refresh Token 삭제
// 요청: 없음
// 응답: 없음 (204)
export const Logout = () => {
    return api.post("/api/usr/logout");
}

// 아이디 찾기 (전화번호로 마스킹된 이메일 조회)
// 요청: ?phone
// 응답: { userId } (마스킹된 이메일)
export const getFindId = (phone) => {
    return api.get("/api/usr/find-id", { params: { phone } });
}

// 비밀번호 재설정 이메일 발송
// 요청: { email }
// 응답: 없음
export const postForgotPassword = (email) => {
    return api.post("/api/usr/forgot-password", { email });
}

// 비밀번호 재설정 (이메일 링크의 토큰 + 새 비밀번호)
// 요청: { token, newPassword(8~16자) }
// 응답: 없음
export const postResetPassword = (token, newPassword) => {
    return api.post("/api/usr/reset-password", { token, newPassword });
}

// 프로필 이미지 수정 (대상은 서버가 로그인 정보로 정함)
// 요청(multipart): { profileImg(파일) }
// 응답: { profileImgNm }
export const UpdateProfileImg = (file) => {
    const fd = new FormData();
    fd.append('profileImg', file);
    return api.put("/api/usr/profile-img", fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}
