import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../../components/common/Modal/ConfirmModal";
import ReviewWriteModal from "./ReviewWriteModal";
import { ListMyReview, DeleteReview } from "../../../api/user/review";
import "./ReviewTab.css";

// 마이페이지 > 후기 관리
// onDeleted: 후기를 지우면 구매 내역의 "작성 완료" 표시도 바뀌어야 하므로 부모에게 알림
function ReviewTab({ onDeleted }) {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState(null); // null = 아직 못 불러옴
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadReviews = useCallback((nextPage) => {
    setLoading(true);
    setLoadFailed(false);
    ListMyReview(nextPage)
      .then(res => {
        const items = res.data.content || [];
        setReviews(prev => (nextPage === 0 ? items : [...(prev || []), ...items]));
        setTotalCount(res.data.totalElements);
        setHasMore(!res.data.last);
        setPage(nextPage);
      })
      .catch(() => {
        if (nextPage === 0) setLoadFailed(true);
        else toast.error("후기를 더 불러오지 못했습니다.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadReviews(0); }, [loadReviews]);

  const handleEdited = () => {
    toast.success("후기가 수정되었습니다.");
    loadReviews(0);
  };

  const handleDelete = () => {
    const { id } = deleteTarget;
    setDeleteTarget(null);
    DeleteReview(id)
      .then(() => {
        toast.success("후기가 삭제되었습니다.");
        onDeleted?.();
        loadReviews(0);
      })
      .catch((e) => toast.error(e.response?.data?.msg || "후기 삭제에 실패했습니다."));
  };

  if (loadFailed) {
    return (
      <div className="mypage-orders-empty">
        <p>후기를 불러오지 못했습니다.</p>
        <button type="button" className="my-review-btn" onClick={() => loadReviews(0)}>다시 시도</button>
      </div>
    );
  }
  if (reviews === null) return <p className="mypage-orders-empty">불러오는 중...</p>;
  if (reviews.length === 0) return <p className="mypage-orders-empty">작성한 후기가 없습니다.</p>;

  return (
    <div className="my-reviews">
      <ConfirmModal
        isOpen={deleteTarget !== null}
        message={`"${deleteTarget?.productNm}" 후기를 삭제하시겠습니까? 삭제한 후기는 되돌릴 수 없습니다.`}
        confirmText="삭제"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      {editTarget && (
        <ReviewWriteModal review={editTarget} onClose={() => setEditTarget(null)} onSuccess={handleEdited} />
      )}

      <p className="my-reviews-count">작성한 후기 {totalCount}개</p>

      <ul className="my-review-list">
        {reviews.map(review => (
          <li key={review.id} className="my-review-card">
            <button
              type="button"
              className="my-review-product"
              disabled={!review.productVisible}
              onClick={() => navigate(`/shop/${review.productId}`)}
            >
              {review.productImgPath
                ? <img src={review.productImgPath} alt="" />
                : <span className="my-review-product-empty" />}
              <span className="my-review-product-info">
                {review.brandNm && <span className="my-review-brand">{review.brandNm}</span>}
                <strong>{review.productNm}</strong>
                {!review.productVisible && <span className="my-review-hidden">판매가 종료된 상품</span>}
              </span>
            </button>

            <div className="my-review-meta">
              <span className="my-review-stars" aria-label={`별점 ${review.rating}점`}>
                {"★".repeat(review.rating)}<span>{"★".repeat(5 - review.rating)}</span>
              </span>
              <span className="my-review-date">{review.createdDate?.slice(0, 10).replaceAll("-", ".")}</span>
            </div>
            <p className="my-review-content">{review.content}</p>
            {review.imgPaths.length > 0 && (
              <div className="my-review-images">
                {review.imgPaths.map((src, i) => <img key={src} src={src} alt={`후기 사진 ${i + 1}`} />)}
              </div>
            )}

            <div className="my-review-actions">
              <button type="button" className="my-review-btn" onClick={() => setEditTarget(review)}>수정</button>
              <button type="button" className="my-review-btn my-review-btn--danger" onClick={() => setDeleteTarget(review)}>삭제</button>
            </div>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button type="button" className="my-review-more" disabled={loading} onClick={() => loadReviews(page + 1)}>
          {loading ? "불러오는 중..." : "더보기"}
        </button>
      )}
    </div>
  );
}

export default ReviewTab;
