import { useState } from "react";
import "./ReviewWriteModal.css"; // 모달 틀(review-modal-*)을 함께 사용
import "./OrderCancelModal.css";

const ETC = "기타";
const CANCEL_REASONS = ["단순 변심", "사이즈·옵션 변경", "다른 상품으로 재주문", ETC];

// onConfirm(reason): 취소 요청. 끝나면 부모가 모달을 닫는다
function OrderCancelModal({ order, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const [etcText, setEtcText] = useState("");
  const [loading, setLoading] = useState(false);

  const finalReason = reason === ETC ? etcText.trim() : reason;

  const handleClose = () => {
    if (!loading) onClose();
  };

  const handleSubmit = () => {
    setLoading(true);
    onConfirm(finalReason);
  };

  return (
    <div className="review-modal-overlay" onClick={handleClose}>
      <div
        className="review-modal order-cancel-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-cancel-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="review-modal-header">
          <h3 id="order-cancel-title">주문 취소</h3>
          <button className="review-modal-close" onClick={handleClose} aria-label="닫기">×</button>
        </div>

        <div className="review-modal-product">
          {order.productImgPath && (
            <img className="review-modal-product-img" src={order.productImgPath} alt={order.productNm} />
          )}
          <div className="review-modal-product-info">
            {order.brandNm && <span className="review-modal-brand">{order.brandNm}</span>}
            <span className="review-modal-product-name">{order.productNm}</span>
          </div>
        </div>

        <fieldset className="order-cancel-reasons" disabled={loading}>
          <legend>취소 사유를 선택해주세요</legend>
          {CANCEL_REASONS.map((item) => (
            <label key={item} className="order-cancel-reason">
              <input
                type="radio"
                name="cancelReason"
                checked={reason === item}
                onChange={() => setReason(item)}
              />
              {item}
            </label>
          ))}
          {reason === ETC && (
            <input
              className="order-cancel-etc"
              type="text"
              placeholder="사유를 간단히 적어주세요"
              aria-label="기타 취소 사유"
              value={etcText}
              onChange={(e) => setEtcText(e.target.value)}
              maxLength={100}
              autoFocus
            />
          )}
        </fieldset>

        <ul className="order-cancel-notice">
          <li>결제 금액은 결제하신 수단으로 환불됩니다.</li>
          <li>사용한 쿠폰과 포인트는 돌려드리고, 적립된 포인트는 회수됩니다.</li>
        </ul>

        <button className="review-modal-submit" onClick={handleSubmit} disabled={loading || !finalReason}>
          {loading ? "취소 처리 중..." : "주문 취소하기"}
        </button>
      </div>
    </div>
  );
}

export default OrderCancelModal;
