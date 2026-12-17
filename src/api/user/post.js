import api from '../api';

// 아래 게시글 API의 응답 Post 형태:
// { id, title, content, userId, userNm, profileImgNm,
//   images: [{ id, imgPath, imgNm, imgOriginNm }],
//   products: [{ id, productNm, productPrice, category, brandNm }],  (태그된 상품)
//   likeCount, commentCount, liked, createdAt, updatedAt }

// 게시글 목록 조회 (비로그인 가능)
// 요청: ?keyword, page, size
// 응답: Page<Post>
export const ListPost = (keyword = '', page = 0, size = 10) => {
    return api.get('/api/usr/post/list', { params: { keyword, page, size } });
}

// 게시글 등록
// 요청(multipart): { title, content, images(파일, 여러 개), productIds(태그할 상품 id, 여러 개) }
// 응답: 없음 (201)
export const InsertPost = (insertForm) => {
    return api.post("/api/usr/post/insert", insertForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 내 게시글 목록 조회
// 요청: ?page, size
// 응답: Page<Post>
export const ListMyPost = (page = 0, size = 10) => {
    return api.get('/api/usr/post/my', { params: { page, size } });
}

// 특정 유저의 게시글 목록 조회
// 요청: path userId + ?page, size
// 응답: Page<Post>
export const ListUserPost = (userId, page = 0, size = 100) => {
    return api.get(`/api/usr/post/user/${userId}`, { params: { page, size } });
}

// 게시글 수정
// 요청(multipart): { id, title, content, images(새로 추가할 파일), productIds }
// 응답: 없음
export const UpdatePost = (updateForm) => {
    return api.put('/api/usr/post/update', updateForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
}

// 게시글 삭제
// 요청: ?id
// 응답: 없음 (204)
export const DeletePost = (id) => {
    return api.delete('/api/usr/post/delete', { params: { id } });
}

// 좋아요 토글
// 요청: ?postId
// 응답: { liked: boolean, likeCount: number }
export const ToggleLike = (postId) => {
    return api.post('/api/usr/post/like/toggle', null, { params: { postId } });
}

// 좋아요 상태 조회
// 요청: ?postId
// 응답: { liked: boolean, likeCount: number }
export const GetLikeStatus = (postId) => {
    return api.get('/api/usr/post/like/status', { params: { postId } });
}

// 좋아요 누른 유저 목록
// 요청: ?postId
// 응답: [{ userId, userNm, profileImgNm }]
export const GetLikeUsers = (postId) => {
    return api.get('/api/usr/post/like/users', { params: { postId } });
}

// 게시글 검색 - 브랜드명 또는 제목으로 검색 (비로그인 가능)
// 요청: ?keyword, page, size
// 응답: Page<Post>
export const SearchPost = (keyword, page = 0, size = 12) => {
    return api.get('/api/usr/post/search', { params: { keyword, page, size } });
}

// 특정 상품이 태그된 게시글 목록 (비로그인 가능)
// 요청: path productId + ?page, size
// 응답: Page<Post>
export const ListPostByProduct = (productId, page = 0, size = 12) => {
    return api.get(`/api/usr/post/product/${productId}`, { params: { page, size } });
}

// 댓글 목록 조회
// 요청: ?postId, page, size
// 응답: Page<{ id, postId, userId, userNm, content, createdAt, updatedAt }>
export const ListComment = (postId, page = 0, size = 10) => {
    return api.get('/api/usr/post/comment/list', { params: { postId, page, size } });
}

// 댓글 등록
// 요청: { postId, content }
// 응답: 없음 (201)
export const InsertComment = (commentDto) => {
    return api.post('/api/usr/post/comment/insert', commentDto);
}

// 댓글 삭제
// 요청: ?id
// 응답: 없음 (204)
export const DeleteComment = (id) => {
    return api.delete('/api/usr/post/comment/delete', { params: { id } });
}
