import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ConfirmPayment } from "../../../api/user/payment";
import "./PaymentPage.css";

// 결제 결과를 아직 모를 때 다시 확인하는 간격과 횟수
const RETRY_INTERVAL = 3000;
const MAX_ATTEMPTS = 10;

function PaymentSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading"); // loading | success | pending(결과 확인 중) | error
  const [orderInfo, setOrderInfo] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const paymentKey = searchParams.get("paymentKey");
    const orderId = searchParams.get("orderId");
    const amount = searchParams.get("amount");

    if (!paymentKey || !orderId || !amount) {
      setStatus("error");
      setErrorMsg("결제 정보가 올바르지 않습니다.");
      return;
    }

    let cancelled = false;
    let timer;
    const confirm = (attempt) => {
      // 결과를 모르는 상태에서 실패로 표시하면 다시 결제할 수 있으므로, 확정될 때까지 같은 요청으로 확인한다
      const retry = () => {
        if (attempt >= MAX_ATTEMPTS) setStatus("pending");
        else timer = setTimeout(() => confirm(attempt + 1), RETRY_INTERVAL);
      };
      ConfirmPayment({ paymentKey, orderId, amount: Number(amount) })
        .then(res => {
          if (cancelled) return;
          if (res.data.status === "PAYING") { retry(); return; }
          setOrderInfo(res.data);
          setStatus("success");
        })
        .catch(err => {
          if (cancelled) return;
          const httpStatus = err.response?.status;
          if (!httpStatus || httpStatus >= 500) { retry(); return; } // 응답을 못 받음 (서버에서는 처리됐을 수 있음)
          setErrorMsg(err.response.data?.msg || "결제 승인 중 오류가 발생했습니다.");
          setStatus("error");
        });
    };
    confirm(1);
    return () => { cancelled = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === "loading") {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <div className="payment-spinner" />
          <p className="payment-loading-text">결제를 처리하는 중입니다...</p>
        </div>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <div className="payment-icon pending">!</div>
          <h2 className="payment-title">결제를 확인하고 있습니다</h2>
          <p className="payment-desc">
            카드사 응답이 늦어지고 있습니다. 다시 결제하지 마시고, 잠시 후 구매 내역에서 결과를 확인해주세요.
            결제되지 않았다면 구매 내역에서 사라지고, 사용한 포인트와 쿠폰은 돌아옵니다.
          </p>
          <div className="payment-actions">
            <button className="payment-btn primary" onClick={() => navigate("/mypage?tab=orders")}>
              구매 내역 보기
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <div className="payment-icon error">✕</div>
          <h2 className="payment-title">결제 실패</h2>
          <p className="payment-desc">{errorMsg}</p>
          <div className="payment-actions">
            <button className="payment-btn secondary" onClick={() => navigate(-2)}>
              상품으로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-card">
        <div className="payment-icon success">✓</div>
        <h2 className="payment-title">결제 완료</h2>
        <p className="payment-desc">주문이 성공적으로 완료되었습니다.</p>

        {orderInfo && (
          <div className="payment-order-info">
            <div className="payment-info-row">
              <span className="payment-info-label">주문 상품</span>
              <span className="payment-info-value">{orderInfo.productNm}</span>
            </div>
            <div className="payment-info-row">
              <span className="payment-info-label">수량</span>
              <span className="payment-info-value">{orderInfo.quantity}개</span>
            </div>
            <div className="payment-info-row">
              <span className="payment-info-label">결제 금액</span>
              <span className="payment-info-value">{orderInfo.actualPayment?.toLocaleString()}원</span>
            </div>
            {orderInfo.usedPoint > 0 && (
              <div className="payment-info-row">
                <span className="payment-info-label">포인트 사용</span>
                <span className="payment-info-value">− {orderInfo.usedPoint?.toLocaleString()}P</span>
              </div>
            )}
            {orderInfo.earnedPoint > 0 && (
              <div className="payment-info-row">
                <span className="payment-info-label">적립 포인트</span>
                <span className="payment-info-value earn">+ {orderInfo.earnedPoint?.toLocaleString()}P</span>
              </div>
            )}
          </div>
        )}

        <div className="payment-actions">
          <button className="payment-btn secondary" onClick={() => navigate("/shop")}>
            쇼핑 계속하기
          </button>
          <button className="payment-btn primary" onClick={() => navigate("/mypage?tab=orders")}>
            주문 내역 보기
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentSuccessPage;
