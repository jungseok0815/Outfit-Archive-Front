import { useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ANONYMOUS, loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { toast } from "react-toastify";
import Navbar from "../../../components/user/header/Header";
import AuthModal from "../auth/AuthPage";
import ConfirmModal from "../../../components/common/Modal/ConfirmModal";
import AddressFormModal from "../../../components/user/address/AddressFormModal";
import { GetProduct } from "../../../api/user/product";
import { InsertOrder, GetOrderResult } from "../../../api/user/order";
import { GetPoint } from "../../../api/user/point";
import { GetMyCoupons } from "../../../api/user/coupon";
import { ListAddress, DeleteAddress, SetDefaultAddress } from "../../../api/user/address";
import { useAuth } from "../../../store/context/UserContext";
import { TOSS_CLIENT_KEY } from "../../../constants/payment";
import { useScrollTopOnOpen } from "../../../utils/pageSnapshot";
import { formatPhone } from "../../../utils/formatPhone";
import "../../../App.css";
import "./OrderPage.css";

// 카드 결제 최소 금액 (토스페이먼츠 기준). 0원 결제는 할 수 없어 포인트도 이만큼 남기고 사용
const MIN_PAYMENT = 100;

const won = (n) => `${(n || 0).toLocaleString()}원`;

// 쿠폰 대상(카테고리/브랜드)에 이 상품이 포함되는지. 대상이 없으면 전체 상품에 사용 가능
const isCouponApplicable = (coupon, product) => {
  const categoryIds = coupon.targetCategoryIds || [];
  const brandIds = coupon.targetBrandIds || [];
  if (categoryIds.length === 0 && brandIds.length === 0) return true;
  return categoryIds.includes(product.category?.id) || brandIds.includes(product.brandId);
};

const getCouponDiscount = (coupon, price) => {
  if (!coupon || price < (coupon.minOrderPrice || 0)) return 0;
  if (coupon.discountType === "FIXED") return Math.min(coupon.discountValue, price);
  const discount = Math.floor(price * coupon.discountValue / 100);
  return coupon.maxDiscountPrice ? Math.min(discount, coupon.maxDiscountPrice) : discount;
};

// 접수한 주문이 생성될 때까지 기다린다 (재고·쿠폰·포인트 검증은 서버의 주문 큐에서 처리)
// 품절 등으로 주문이 생성되지 않으면 이유를 담아 에러를 던진다
const RESULT_INTERVAL = 500;
const RESULT_TIMEOUT = 10000;
const waitForOrder = async (tossOrderId) => {
  const deadline = Date.now() + RESULT_TIMEOUT;
  while (Date.now() < deadline) {
    const { data } = await GetOrderResult(tossOrderId);
    if (data.status === "SUCCESS") return;
    if (data.status === "FAILED") throw new Error(data.message || "주문을 처리하지 못했습니다.");
    await new Promise(resolve => setTimeout(resolve, RESULT_INTERVAL));
  }
  throw new Error("주문이 많아 처리가 지연되고 있습니다. 결제는 되지 않았으니 잠시 후 다시 시도해주세요.");
};

const formatCouponLabel = (c) => {
  const discount = c.discountType === "FIXED"
    ? `${won(c.discountValue)} 할인`
    : `${c.discountValue}% 할인${c.maxDiscountPrice ? ` (최대 ${won(c.maxDiscountPrice)})` : ""}`;
  return `${c.couponName} — ${discount}`;
};

// 주문 페이지: /order?productId=1&size=M
function OrderPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");
  const sizeNm = searchParams.get("size");
  useScrollTopOnOpen();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(null); // null: 닫힘, "new": 추가, 배송지 객체: 수정
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [coupons, setCoupons] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [availablePoint, setAvailablePoint] = useState(0);
  const [pointInput, setPointInput] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 고르던 배송지는 유지하고, 새로 추가한 배송지가 있으면 그것을 선택
  const loadAddresses = () => {
    ListAddress()
      .then(res => {
        const list = res.data || [];
        const added = addresses.length > 0 && list.find(a => !addresses.some(prev => prev.id === a.id));
        const kept = list.find(a => a.id === selectedAddressId);
        const next = added || kept || list.find(a => a.isDefault) || list[0];
        setAddresses(list);
        setSelectedAddressId(next?.id ?? null);
      })
      .catch(() => toast.error("배송지를 불러오지 못했습니다."));
  };

  useEffect(() => {
    if (!productId) { setLoading(false); return; }
    setLoading(true);
    GetProduct(productId)
      .then(res => setProduct(res.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    if (!user) return;
    GetPoint().then(res => setAvailablePoint(res.data.point || 0)).catch(() => {});
    GetMyCoupons()
      .then(res => setCoupons((res.data || []).filter(c => !c.isUsed && new Date(c.expiredAt) >= new Date())))
      .catch(() => {});
    loadAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const goBack = () => (location.key === "default"
    ? navigate(productId ? `/shop/${productId}` : "/shop", { replace: true })
    : navigate(-1));

  const renderMessage = (message, buttonText, onClick) => (
    <div className="app">
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      <div className="checkout-message">
        <p>{message}</p>
        <button type="button" className="checkout-small-btn" onClick={onClick}>{buttonText}</button>
      </div>
    </div>
  );

  if (!user) return renderMessage("로그인 후 주문할 수 있습니다.", "로그인", () => setShowAuthModal(true));
  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <p className="checkout-message">주문 정보를 불러오는 중...</p>
      </div>
    );
  }
  if (!product) return renderMessage("상품을 찾을 수 없습니다.", "쇼핑 계속하기", () => navigate("/shop"));

  const hasSizes = product.sizes?.length > 0;
  const size = hasSizes ? product.sizes.find(s => s.sizeNm === sizeNm) : null;
  if (product.hidden) return renderMessage("판매가 중단된 상품입니다.", "상품으로 돌아가기", goBack);
  if (hasSizes && !size) return renderMessage("사이즈를 다시 선택해주세요.", "상품으로 돌아가기", goBack);

  const stock = (hasSizes ? size.quantity : product.productQuantity) || 0;
  if (stock < 1) return renderMessage("품절된 상품입니다.", "상품으로 돌아가기", goBack);

  // ── 금액 계산 ──
  const totalPrice = product.productPrice * quantity;
  const usableCoupons = coupons.filter(c => isCouponApplicable(c, product));
  const couponDiscount = getCouponDiscount(selectedCoupon, totalPrice);
  const priceAfterCoupon = totalPrice - couponDiscount;
  const maxPoint = Math.max(0, Math.min(availablePoint, priceAfterCoupon - MIN_PAYMENT));
  const usePoint = Math.min(pointInput, maxPoint);
  const finalPrice = priceAfterCoupon - usePoint;
  const belowMinimum = finalPrice < MIN_PAYMENT;

  // ── 배송지 ──
  const handleSetDefault = (id) => {
    SetDefaultAddress(id)
      .then(loadAddresses)
      .catch(() => toast.error("기본 배송지 설정에 실패했습니다."));
  };

  const handleDeleteAddress = () => {
    const { id } = deleteTarget;
    setDeleteTarget(null);
    DeleteAddress(id)
      .then(loadAddresses)
      .catch(() => toast.error("배송지 삭제에 실패했습니다."));
  };

  // ── 결제 ──
  const handlePay = async () => {
    const addr = addresses.find(a => a.id === selectedAddressId);
    if (!addr) { setError("배송지를 선택해주세요."); return; }
    if (!TOSS_CLIENT_KEY) { setError("결제 설정이 완료되지 않아 결제할 수 없습니다."); return; }

    setSubmitting(true);
    setError("");
    try {
      const res = await InsertOrder({
        productId: product.id,
        quantity,
        recipientName: addr.recipientName,
        recipientPhone: addr.recipientPhone,
        shippingAddress: `[${addr.zipCode}] ${addr.baseAddress} ${addr.detailAddress || ""}`.trim(),
        usePoint,
        sizeNm: size?.sizeNm || null,
        // 수량을 줄여 최소 주문금액에 못 미치면 쿠폰은 적용하지 않음
        userCouponId: couponDiscount > 0 ? selectedCoupon.userCouponId : null,
      });
      await waitForOrder(res.data.tossOrderId);
      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY);
      // 카드 정보를 저장하지 않는 일반 결제라 고객 식별이 필요 없음 (회원 번호는 토스 규칙에 맞지 않음)
      const payment = tossPayments.payment({ customerKey: ANONYMOUS });
      // 성공하면 토스가 successUrl로 이동시키므로 아래 코드는 실행되지 않음
      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: finalPrice },
        orderId: res.data.tossOrderId,
        orderName: product.productNm,
        customerName: addr.recipientName,
        successUrl: `${window.location.origin}/payment/success`,
        failUrl: `${window.location.origin}/payment/fail`,
      });
    } catch (err) {
      setError(err?.response?.data?.msg || err?.message || "결제를 진행하지 못했습니다. 다시 시도해주세요.");
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <Navbar />
      <ConfirmModal
        isOpen={deleteTarget !== null}
        message={`"${deleteTarget?.recipientName}" 님의 배송지를 삭제하시겠습니까?`}
        confirmText="삭제"
        onConfirm={handleDeleteAddress}
        onCancel={() => setDeleteTarget(null)}
      />
      {addressForm && (
        <AddressFormModal
          address={addressForm === "new" ? null : addressForm}
          isFirst={addresses.length === 0}
          onClose={() => setAddressForm(null)}
          onSaved={() => { setAddressForm(null); setError(""); loadAddresses(); }}
        />
      )}

      <div className="checkout-container">
        <button type="button" className="checkout-back" onClick={goBack}>← 상품으로 돌아가기</button>
        <h1 className="checkout-title">주문하기</h1>

        <div className="checkout-layout">
          <div className="checkout-main">
            {/* 주문 상품 */}
            <section className="checkout-section">
              <h2 className="checkout-section-title">주문 상품</h2>
              <div className="checkout-product">
                <div className="checkout-product-img">
                  {product.images?.length > 0 && <img src={product.images[0].imgPath} alt={product.productNm} />}
                </div>
                <div className="checkout-product-info">
                  <span className="checkout-product-brand">{product.brandNm}</span>
                  <strong className="checkout-product-name">{product.productNm}</strong>
                  {product.productEnNm && <span className="checkout-sub">{product.productEnNm}</span>}
                  {size && <span className="checkout-sub">사이즈 {size.sizeNm}</span>}
                  <span className="checkout-product-price">{won(product.productPrice)}</span>
                </div>
              </div>
              <div className="checkout-quantity">
                <span>수량</span>
                <button type="button" aria-label="수량 줄이기" disabled={quantity <= 1} onClick={() => setQuantity(q => q - 1)}>−</button>
                <strong>{quantity}</strong>
                <button type="button" aria-label="수량 늘리기" disabled={quantity >= stock} onClick={() => setQuantity(q => q + 1)}>+</button>
                <span className="checkout-sub">재고 {stock}개</span>
              </div>
            </section>

            {/* 배송지 */}
            <section className="checkout-section">
              <div className="checkout-section-head">
                <h2 className="checkout-section-title">배송지</h2>
                <button type="button" className="checkout-small-btn" onClick={() => setAddressForm("new")}>+ 배송지 추가</button>
              </div>
              {addresses.length === 0 ? (
                <p className="checkout-empty">등록된 배송지가 없습니다. 배송지를 추가해주세요.</p>
              ) : (
                <ul className="checkout-address-list">
                  {addresses.map(addr => (
                    <li key={addr.id} className={`checkout-address ${addr.id === selectedAddressId ? "selected" : ""}`}>
                      <label>
                        <input
                          type="radio"
                          name="address"
                          checked={addr.id === selectedAddressId}
                          onChange={() => { setSelectedAddressId(addr.id); setError(""); }}
                        />
                        <span className="checkout-address-body">
                          <span className="checkout-address-top">
                            <strong>{addr.recipientName}</strong>
                            <span className="checkout-sub">{formatPhone(addr.recipientPhone)}</span>
                            {addr.isDefault && <span className="checkout-badge">기본</span>}
                          </span>
                          <span className="checkout-address-text">[{addr.zipCode}] {addr.baseAddress} {addr.detailAddress}</span>
                        </span>
                      </label>
                      <div className="checkout-address-actions">
                        {!addr.isDefault && <button type="button" onClick={() => handleSetDefault(addr.id)}>기본으로 설정</button>}
                        <button type="button" onClick={() => setAddressForm(addr)}>수정</button>
                        <button type="button" onClick={() => setDeleteTarget(addr)}>삭제</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 쿠폰 */}
            <section className="checkout-section">
              <h2 className="checkout-section-title">쿠폰</h2>
              {usableCoupons.length === 0 ? (
                <p className="checkout-sub">이 상품에 사용할 수 있는 쿠폰이 없습니다.</p>
              ) : (
                <select
                  className="checkout-input"
                  aria-label="쿠폰 선택"
                  value={selectedCoupon?.userCouponId || ""}
                  onChange={(e) => setSelectedCoupon(usableCoupons.find(c => String(c.userCouponId) === e.target.value) || null)}
                >
                  <option value="">쿠폰 선택 안함</option>
                  {usableCoupons.map(c => {
                    const short = totalPrice < (c.minOrderPrice || 0);
                    return (
                      <option key={c.userCouponId} value={c.userCouponId} disabled={short}>
                        {formatCouponLabel(c)}{short ? ` · ${won(c.minOrderPrice)} 이상 구매 시` : ""}
                      </option>
                    );
                  })}
                </select>
              )}
              {selectedCoupon && couponDiscount === 0 && (
                <p className="checkout-warn">{won(selectedCoupon.minOrderPrice)} 이상 구매해야 쓸 수 있어 쿠폰이 적용되지 않았습니다.</p>
              )}
            </section>

            {/* 포인트 */}
            <section className="checkout-section">
              <div className="checkout-section-head">
                <h2 className="checkout-section-title">포인트</h2>
                <span className="checkout-sub">보유 <strong>{availablePoint.toLocaleString()}P</strong></span>
              </div>
              <div className="checkout-point-row">
                <input
                  className="checkout-input"
                  type="text"
                  inputMode="numeric"
                  aria-label="사용할 포인트"
                  placeholder="0"
                  value={usePoint > 0 ? usePoint.toLocaleString() : ""}
                  onChange={(e) => setPointInput(Math.min(Number(e.target.value.replace(/\D/g, "")), maxPoint))}
                  disabled={maxPoint === 0}
                />
                <button type="button" className="checkout-small-btn" disabled={maxPoint === 0} onClick={() => setPointInput(maxPoint)}>전액 사용</button>
              </div>
              {availablePoint > maxPoint && (
                <p className="checkout-sub">카드 결제 최소 금액 {won(MIN_PAYMENT)}을 남기고 최대 {maxPoint.toLocaleString()}P까지 쓸 수 있습니다.</p>
              )}
            </section>
          </div>

          {/* 결제 금액 */}
          <aside className="checkout-aside">
            <h2 className="checkout-section-title">결제 금액</h2>
            <div className="checkout-row"><span>상품금액</span><span>{won(totalPrice)}</span></div>
            {couponDiscount > 0 && <div className="checkout-row discount"><span>쿠폰 할인</span><span>− {won(couponDiscount)}</span></div>}
            {usePoint > 0 && <div className="checkout-row discount"><span>포인트 사용</span><span>− {usePoint.toLocaleString()}P</span></div>}
            <div className="checkout-row total"><span>최종 결제금액</span><strong>{won(finalPrice)}</strong></div>
            <div className="checkout-pay-bar">
              {belowMinimum && <p className="checkout-warn">카드 결제는 {won(MIN_PAYMENT)} 이상부터 가능합니다.</p>}
              {error && <p className="checkout-warn" role="alert">{error}</p>}
              <button type="button" className="checkout-pay-btn" disabled={submitting || belowMinimum} onClick={handlePay}>
                {submitting ? "처리 중..." : `${won(finalPrice)} 결제하기`}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default OrderPage;
