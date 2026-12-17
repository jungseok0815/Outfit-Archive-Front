import api from '../api';

// 팔로워/팔로잉 수 조회
// 요청: path userId
// 응답: { followerCount, followingCount }
export const GetFollowCount = (userId) =>
    api.get(`/api/usr/follow/${userId}/count`);

// 팔로워 목록 조회
// 요청: path userId
// 응답: [{ id, userId, userNm, profileImgNm }]
export const GetFollowerList = (userId) =>
    api.get(`/api/usr/follow/${userId}/followers`);

// 팔로잉 목록 조회
// 요청: path userId
// 응답: [{ id, userId, userNm, profileImgNm }]
export const GetFollowingList = (userId) =>
    api.get(`/api/usr/follow/${userId}/followings`);

// 내가 대상 유저를 팔로우 중인지 확인
// 요청: path targetId
// 응답: { following: boolean }
export const CheckFollow = (targetId) =>
    api.get(`/api/usr/follow/${targetId}/status`);

// 팔로우
// 요청: path targetId
// 응답: 없음
export const Follow = (targetId) =>
    api.post(`/api/usr/follow/${targetId}`);

// 언팔로우
// 요청: path targetId
// 응답: 없음 (204)
export const Unfollow = (targetId) =>
    api.delete(`/api/usr/follow/${targetId}`);
