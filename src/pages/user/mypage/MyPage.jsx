import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../../../components/user/header/Header";
import AuthModal from "../auth/AuthPage";
import ProfileEditModal from "./ProfileEditModal";
import ReviewWriteModal from "./ReviewWriteModal";
import OrderCancelModal from "./OrderCancelModal";
import AddressTab from "./AddressTab";
import ReviewTab from "./ReviewTab";
import { useAuth } from "../../../store/context/UserContext";
import { UpdateProfileImg } from '../../../api/user/auth';
import { GetPoint, GetPointHistory } from '../../../api/user/point';
import { ListMyOrder } from '../../../api/user/order';
import { CancelPayment } from '../../../api/user/payment';
import { ListWishlist, ToggleWishlist } from '../../../api/user/wishlist';
import { IssueCoupon, GetMyCoupons } from '../../../api/user/coupon';
import "../../../App.css";
import "./MyPage.css";

// 내 페이지 왼쪽 메뉴
const MYPAGE_MENU = [
  { label: '쇼핑 정보', items: [
    { value: 'orders', label: '구매 내역' },
    { value: 'reviews', label: '후기 관리' },
    { value: 'wishlist', label: '관심 상품' },
    { value: 'points', label: '포인트' },
    { value: 'coupons', label: '쿠폰' },
    { value: 'addresses', label: '배송지 관리' },
  ] },
];
const MYPAGE_TAB_LABELS = { orders: '구매 내역', reviews: '후기 관리', wishlist: '관심 상품', points: '포인트', coupons: '쿠폰', addresses: '배송지 관리' };

function MyPage() {
  // 선택된 메뉴를 주소(?tab=wishlist 등)에 저장 → 헤더 "관심"에서 바로 열기, 새로고침/뒤로가기 유지
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const profileImgInputRef = useRef(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState("orders");
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [currentPoint, setCurrentPoint] = useState(0);
  const [pointHistory, setPointHistory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [cancelOrder, setCancelOrder] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [couponCode, setCouponCode] = useState('');
  const [couponIssuing, setCouponIssuing] = useState(false);
  const [loadedTabs, setLoadedTabs] = useState(new Set());

  const loadOrders = () => {
    ListMyOrder(0, 50)
      .then(res => setOrders(res.data.content || []))
      .catch(() => {});
  };

  const handleConfirmCancel = (cancelReason) => {
    CancelPayment(cancelOrder.tossOrderId, cancelReason)
      .then(res => {
        if (res.data.status === 'CANCELLED') toast.success('주문이 취소되었습니다.');
        else toast.info('취소를 처리하고 있습니다. 잠시 후 자동으로 완료됩니다.');
      })
      .catch(err => toast.error(err.response?.data?.msg || '취소 결과를 확인하지 못했습니다. 구매 내역을 확인해주세요.'))
      .finally(() => {
        setCancelOrder(null);
        loadOrders();
        // 포인트·쿠폰이 바뀌었으므로 해당 탭을 열 때 다시 불러온다
        setLoadedTabs(prev => new Set([...prev].filter(tab => tab !== 'points' && tab !== 'coupons')));
      });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (loadedTabs.has(tab)) return;
    setLoadedTabs(prev => new Set([...prev, tab]));

    if (tab === 'orders') {
      loadOrders();
    } else if (tab === 'points') {
      GetPoint()
        .then(res => setCurrentPoint(res.data.point))
        .catch(() => {});
      GetPointHistory(0, 20)
        .then(res => setPointHistory(res.data.content || []))
        .catch(() => {});
    } else if (tab === 'wishlist') {
      ListWishlist(0, 50)
        .then(res => setWishlist(res.data.content || []))
        .catch(() => {});
    } else if (tab === 'coupons') {
      GetMyCoupons()
        .then(res => setCoupons(res.data || []))
        .catch(() => {});
    }
  };

  const loadCoupons = () => {
    GetMyCoupons()
      .then(res => setCoupons(res.data || []))
      .catch(() => {});
  };

  const handleCouponIssue = () => {
    if (!couponCode.trim()) { toast.error('쿠폰 코드를 입력해주세요.'); return; }
    if (coupons.some(c => c.couponCode === couponCode.trim())) {
      toast.error('이미 보유하거나 사용한 쿠폰입니다.');
      return;
    }
    setCouponIssuing(true);
    IssueCoupon(couponCode.trim())
      .then(() => {
        toast.success('쿠폰이 등록되었습니다.');
        setCouponCode('');
        loadCoupons();
      })
      .catch((e) => {
        const msg = e.response?.data?.msg || '쿠폰 등록에 실패했습니다.';
        toast.error(msg);
      })
      .finally(() => setCouponIssuing(false));
  };

  const isReviewEligible = (order) => {
    if (order.status !== 'DELIVERED') return false;
    if (order.reviewWritten) return false;
    if (!order.deliveredDate) return true;
    const delivered = new Date(order.deliveredDate);
    const twoWeeksLater = new Date(delivered.getTime() + 14 * 24 * 60 * 60 * 1000);
    return new Date() <= twoWeeksLater;
  };

  // 로그인 정보가 바뀌면 탭을 열 때 다시 불러온다
  useEffect(() => {
    setLoadedTabs(new Set());
  }, [user]);

  // 주소의 ?tab= 값이 바뀌면 해당 메뉴 열기 (값이 없으면 구매 내역)
  useEffect(() => {
    handleTabChange(MYPAGE_TAB_LABELS[tabParam] ? tabParam : 'orders');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabParam, user]);

  const handleProfileImgChange = (e) => {
    const file = e.target.files[0];
    if (!file || !user?.id) return;
    UpdateProfileImg(file)
      .then(res => {
        login({ ...user, profileImgNm: res.data.profileImgNm });
      })
      .catch(() => toast.error('프로필 이미지 변경에 실패했습니다.'));
    e.target.value = '';
  };

  const displayName = user?.userNm || "";
  const avatarSrc = user?.profileImgNm || null;

  return (
    <div className="app">
      {cancelOrder && (
        <OrderCancelModal
          order={cancelOrder}
          onClose={() => setCancelOrder(null)}
          onConfirm={handleConfirmCancel}
        />
      )}
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showProfileEditModal && (
        <ProfileEditModal
          onClose={() => setShowProfileEditModal(false)}
          onSuccess={() => setShowProfileEditModal(false)}
        />
      )}
      {reviewOrder && (
        <ReviewWriteModal
          order={reviewOrder}
          onClose={() => setReviewOrder(null)}
          onSuccess={loadOrders}
        />
      )}

      <div className="mypage-layout has-sidebar">
      {/* 왼쪽 메뉴 (KREAM 마이페이지 형태) */}
      <aside className="mypage-sidebar">
        <h2 className="mypage-sidebar-title">마이 페이지</h2>
        {MYPAGE_MENU.map(group => (
          <div key={group.label} className="mypage-sidebar-group">
            <p className="mypage-sidebar-label">{group.label}</p>
            {group.items.map(item => (
              <button
                key={item.value}
                className={`mypage-sidebar-item ${activeTab === item.value ? 'active' : ''}`}
                onClick={() => setSearchParams({ tab: item.value })}
              >
                {item.label}
              </button>
            ))}
          </div>
        ))}
        <div className="mypage-sidebar-group">
          <p className="mypage-sidebar-label">내 정보</p>
          <button className="mypage-sidebar-item" onClick={() => setShowProfileEditModal(true)}>프로필 편집</button>
        </div>
      </aside>

      <div className="mypage-main">
      {/* 프로필 헤더 */}
      <div className="mypage-profile">
        <input
          type="file"
          accept="image/*"
          ref={profileImgInputRef}
          onChange={handleProfileImgChange}
          style={{ display: 'none' }}
        />
        <div className="mypage-avatar-wrap" onClick={() => profileImgInputRef.current?.click()}>
          {avatarSrc
            ? <img className="mypage-avatar" src={avatarSrc} alt="프로필" />
            : <div className="mypage-avatar mypage-avatar-placeholder">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#bcbcbc" strokeWidth="1.5">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
              </div>
          }
          <div className="mypage-avatar-overlay">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="1.5">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
        </div>
        <div className="mypage-info">
          <div className="mypage-info-header">
            <h2 className="mypage-username">{displayName}</h2>
            <button className="mypage-edit-btn" onClick={() => setShowProfileEditModal(true)}>프로필 편집</button>
          </div>
          {user?.bio && <p className="mypage-bio">{user.bio}</p>}
        </div>
      </div>

      {/* 선택한 메뉴 제목 */}
      <h3 className="mypage-content-title">{MYPAGE_TAB_LABELS[activeTab]}</h3>

      {/* 구매내역 탭 */}
      {activeTab === "orders" && (
        <div className="mypage-orders">
          {orders.length === 0 ? (
            <p className="mypage-orders-empty">구매 내역이 없습니다.</p>
          ) : (
            orders.map((order) => {
              const statusMap = {
                PAYING: { label: "결제 확인 중", cls: "" },
                PAYMENT_COMPLETE: { label: "결제완료", cls: "status-paid" },
                SHIPPING: { label: "배송중", cls: "status-shipping" },
                DELIVERED: { label: "배송완료", cls: "status-delivered" },
                CANCELING: { label: "취소 처리 중", cls: "status-cancelled" },
                CANCELLED: { label: "취소", cls: "status-cancelled" },
              };
              const { label, cls } = statusMap[order.status] || { label: order.status, cls: "" };
              return (
                <div key={order.orderId} className="mypage-order-item">
                  <div className="mypage-order-header">
                    <span className="mypage-order-date">{order.orderDate?.substring(0, 10)}</span>
                    <span className={`mypage-order-status ${cls}`}>{label}</span>
                  </div>
                  <div className="mypage-order-body">
                    {order.productImgPath ? (
                      <img
                        className="mypage-order-img"
                        src={order.productImgPath}
                        alt={order.productNm}
                      />
                    ) : (
                      <div className="mypage-order-img mypage-order-img-empty" />
                    )}
                    <div className="mypage-order-info">
                      {order.brandNm && <span className="mypage-order-brand">{order.brandNm}</span>}
                      <span className="mypage-order-product">{order.productNm}</span>
                      {order.productEnNm && <span className="mypage-order-product-en">{order.productEnNm}</span>}
                      {order.sizeNm && <span className="mypage-order-size">사이즈 {order.sizeNm}</span>}
                      <span className="mypage-order-qty">수량 {order.quantity}개</span>
                    </div>
                    <strong className="mypage-order-price">{(order.actualPayment ?? order.totalPrice)?.toLocaleString()}원</strong>
                  </div>
                  {(order.couponDiscount > 0 || order.usedPoint > 0 || order.earnedPoint > 0) && (
                    <div className="mypage-order-payment-detail">
                      <div className="mypage-order-payment-row">
                        <span>상품금액</span>
                        <span>{order.totalPrice?.toLocaleString()}원</span>
                      </div>
                      {order.couponDiscount > 0 && (
                        <div className="mypage-order-payment-row discount">
                          <span>쿠폰 할인</span>
                          <span>− {order.couponDiscount?.toLocaleString()}원</span>
                        </div>
                      )}
                      {order.usedPoint > 0 && (
                        <div className="mypage-order-payment-row discount">
                          <span>포인트 사용</span>
                          <span>− {order.usedPoint?.toLocaleString()}P</span>
                        </div>
                      )}
                      {order.earnedPoint > 0 && order.status !== 'CANCELLED' && (
                        <div className="mypage-order-payment-row earn">
                          <span>포인트 적립</span>
                          <span>+ {order.earnedPoint?.toLocaleString()}P</span>
                        </div>
                      )}
                    </div>
                  )}
                  {order.status === 'SHIPPING' && (
                    <div className="mypage-order-tracking">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
                        <rect x="9" y="11" width="14" height="10" rx="2" />
                        <circle cx="12" cy="16" r="1" />
                        <circle cx="20" cy="16" r="1" />
                      </svg>
                      {order.trackingNumber ? (
                        <>
                          <span className="mypage-order-tracking-label">송장번호</span>
                          <span className="mypage-order-tracking-number">{order.trackingNumber}</span>
                          <button
                            className="mypage-order-tracking-btn"
                            onClick={() => window.open(`https://search.naver.com/search.naver?query=${order.trackingNumber}`, '_blank')}
                          >
                            배송 조회
                          </button>
                        </>
                      ) : (
                        <span className="mypage-order-tracking-label">배송 준비 중</span>
                      )}
                    </div>
                  )}
                  {(order.recipientName || order.shippingAddress) && (
                    <div className="mypage-order-shipping">
                      {order.recipientName && <span>{order.recipientName} {order.recipientPhone}</span>}
                      {order.shippingAddress && <span>{order.shippingAddress}</span>}
                    </div>
                  )}
                  {order.status === 'PAYMENT_COMPLETE' && (
                    <div className="mypage-order-review">
                      <button className="mypage-review-btn" onClick={() => setCancelOrder(order)}>
                        주문 취소
                      </button>
                    </div>
                  )}
                  {order.status === 'DELIVERED' && (
                    <div className="mypage-order-review">
                      {order.reviewWritten ? (
                        <span className="mypage-review-done-badge">작성 완료</span>
                      ) : isReviewEligible(order) ? (
                        <button
                          className="mypage-review-btn"
                          onClick={() => setReviewOrder(order)}
                        >
                          후기 작성
                        </button>
                      ) : (
                        <span className="mypage-review-expired">작성 기간 만료</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 포인트현황 탭 */}
      {activeTab === "points" && (
        <div className="mypage-points">
          <div className="mypage-points-card">
            <span className="mypage-points-label">보유 포인트</span>
            <strong className="mypage-points-balance">
              {currentPoint.toLocaleString()}<em>P</em>
            </strong>
            <div className="mypage-points-stats">
              <div className="mypage-points-stat">
                <span>총 적립 ({pointHistory.filter(h => h.type === 'EARN').length}건)</span>
                <strong className="earn">
                  +{pointHistory.filter(h => h.type === 'EARN').reduce((sum, h) => sum + h.amount, 0).toLocaleString()} P
                </strong>
              </div>
              <div className="mypage-points-stat">
                <span>총 사용 ({pointHistory.filter(h => h.type === 'USE').length}건)</span>
                <strong>
                  {pointHistory.filter(h => h.type === 'USE').reduce((sum, h) => sum + h.amount, 0).toLocaleString()} P
                </strong>
              </div>
            </div>
          </div>

          <div className="mypage-usage-section">
            <h3 className="mypage-usage-title">포인트 내역</h3>
            <div className="mypage-usage-list">
              {pointHistory.map((item) => (
                <div key={item.id} className="mypage-usage-item">
                  <div className="mypage-usage-item-left">
                    <span className="mypage-usage-category">{item.type === 'EARN' ? '적립' : '사용'}</span>
                    <span className="mypage-usage-desc">{item.description}</span>
                    <span className="mypage-usage-date">{item.createdAt?.substring(0, 10)}</span>
                  </div>
                  <span className={`mypage-usage-amount ${item.amount > 0 ? 'earn' : ''}`}>
                    {item.amount > 0 ? '+' : ''}{item.amount.toLocaleString()} P
                  </span>
                </div>
              ))}
              {pointHistory.length === 0 && (
                <div className="mypage-usage-item">
                  <div className="mypage-usage-item-left">
                    <span className="mypage-usage-desc">포인트 내역이 없습니다.</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 관심상품 탭 */}
      {activeTab === "wishlist" && (
        <div className="mypage-wishlist">
          {wishlist.length === 0 ? (
            <p className="mypage-orders-empty">관심 등록한 상품이 없습니다.</p>
          ) : (
            <div className="mypage-wishlist-grid">
              {wishlist.map((item) => (
                <div key={item.wishlistId} className="mypage-wishlist-item">
                  <div
                    className="mypage-wishlist-img-wrap"
                    onClick={() => navigate(`/shop/${item.productId}`)}
                  >
                    {item.imgPath ? (
                      <img src={item.imgPath} alt={item.productNm} />
                    ) : (
                      <div className="mypage-wishlist-img-empty" />
                    )}
                  </div>
                  <div className="mypage-wishlist-info" onClick={() => navigate(`/shop/${item.productId}`)}>
                    <span className="mypage-wishlist-brand">{item.brandNm}</span>
                    <p className="mypage-wishlist-name">{item.productNm}</p>
                    {item.productEnNm && <p className="mypage-wishlist-name-en">{item.productEnNm}</p>}
                    <span className="mypage-wishlist-price">{item.productPrice?.toLocaleString()}원</span>
                  </div>
                  <button
                    className="mypage-wishlist-remove"
                    onClick={() => {
                      ToggleWishlist(item.productId)
                        .then(() => setWishlist(prev => prev.filter(p => p.wishlistId !== item.wishlistId)))
                        .catch(() => {});
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#222" stroke="#222" strokeWidth="1.8">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 배송지 탭 */}
      {activeTab === "addresses" && user && <AddressTab key={user.id} />}

      {/* 후기 관리 탭 */}
      {activeTab === "reviews" && user && (
        <ReviewTab
          key={user.id}
          onDeleted={() => setLoadedTabs(prev => new Set([...prev].filter(tab => tab !== 'orders')))}
        />
      )}

      {/* 쿠폰 탭 */}
      {activeTab === "coupons" && (
        <div className="mypage-coupons">
          {/* 쿠폰 코드 등록 */}
          <div className="mypage-coupon-issue">
            <h4 className="mypage-coupon-issue-title">쿠폰 코드 등록</h4>
            <div className="mypage-coupon-issue-row">
              <input
                className="mypage-coupon-input"
                type="text"
                placeholder="쿠폰 코드를 입력하세요"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleCouponIssue()}
              />
              <button
                className="mypage-coupon-issue-btn"
                onClick={handleCouponIssue}
                disabled={couponIssuing}
              >
                {couponIssuing ? '등록 중...' : '등록'}
              </button>
            </div>
          </div>

          {/* 보유 쿠폰 목록 */}
          <div className="mypage-coupon-list">
            <h4 className="mypage-coupon-list-title">보유 쿠폰 ({coupons.length})</h4>
            {coupons.length === 0 ? (
              <p className="mypage-coupon-empty">보유한 쿠폰이 없습니다.</p>
            ) : (
              coupons.map((c) => (
                <div key={c.userCouponId} className={`mypage-coupon-card${c.isUsed ? ' mypage-coupon-card--used' : ''}`}>
                  {c.isUsed && <span className="mypage-coupon-used-badge">사용완료</span>}
                  <div className="mypage-coupon-card-left">
                    <span className="mypage-coupon-card-name">{c.couponName}</span>
                    <span className="mypage-coupon-card-code">{c.couponCode}</span>
                    <span className="mypage-coupon-card-min">{c.minOrderPrice.toLocaleString()}원 이상 구매 시</span>
                    <span className="mypage-coupon-card-expire">
                      ~{c.expiredAt?.substring(0, 10)} 까지
                    </span>
                  </div>
                  <div className="mypage-coupon-card-right">
                    <span className="mypage-coupon-card-discount">
                      {c.discountType === 'FIXED'
                        ? `${c.discountValue.toLocaleString()}원`
                        : `${c.discountValue}%`}
                    </span>
                    <span className="mypage-coupon-card-discount-label">할인</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      </div>
      </div>
    </div>
  );
}

export default MyPage;
