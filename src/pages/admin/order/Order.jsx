import { useState, useEffect, useMemo, useRef } from 'react';
import { Package, Truck, CheckCircle, Clock, ChevronDown, MapPin, Phone, User, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import './Order.css';
import { ListOrder, ListAllOrders, CountOrderStatus, UpdateOrderStatus, RegisterShipping, CancelOrder, DeleteOrder } from '../../../api/admin/order';
import { toast } from "react-toastify";
import ConfirmModal from '../../../components/common/Modal/ConfirmModal';
import Pagination from '../../../components/common/Pagination/Pagination';
import { ADMIN_ROLE } from '../../../constants/adminRole';
import { can, PERMISSION } from '../../../constants/adminPermission';
import { ORDER_STATUS, ORDER_STATUS_INFO, ORDER_STATUS_FLOW, getOrderStatusInfo } from '../../../constants/orderStatus';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import AdminSearch from '../../../components/admin/AdminSearch/AdminSearch';

const PAGE_SIZE = 10;

const getStatusIcon = (status) => {
    switch (status) {
        case ORDER_STATUS.PAYMENT_COMPLETE: return <Clock className="w-4 h-4" />;
        case ORDER_STATUS.SHIPPING: return <Truck className="w-4 h-4" />;
        case ORDER_STATUS.DELIVERED: return <CheckCircle className="w-4 h-4" />;
        case ORDER_STATUS.CANCELLED: return <Clock className="w-4 h-4" />;
        default: return <Clock className="w-4 h-4" />;
    }
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${days[date.getDay()]})`;
};

const formatDateKey = (dateStr) => {
    if (!dateStr) return '';
    return dateStr.substring(0, 10);
};

const OrderManagement = ({ user }) => {
    const brandId = user?.adminRole === ADMIN_ROLE.PARTNER ? user?.brandId : null;

    const [orders, setOrders] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [statusCounts, setStatusCounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [inputValue, setInputValue] = useState('');   // 입력 중인 검색어
    const [searchTerm, setSearchTerm] = useState('');   // 실제로 조회한 검색어
    const [statusFilter, setStatusFilter] = useState('전체');
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [trackingInputs, setTrackingInputs] = useState({});
    const [confirmTarget, setConfirmTarget] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);
    const debounceRef = useRef(null);

    const status = statusFilter === '전체' ? null : statusFilter;

    // 지금 보고 있는 페이지와 상태별 건수를 다시 조회
    const reload = () => setReloadKey(prev => prev + 1);

    useEffect(() => {
        let ignore = false; // 조건이 바뀐 뒤 늦게 도착한 이전 응답은 버린다
        setLoading(true);
        setLoadError(false);
        Promise.all([
            ListOrder(searchTerm, currentPage - 1, PAGE_SIZE, brandId, { status }),
            CountOrderStatus(brandId),
        ])
            .then(([{ data }, { data: counts }]) => {
                if (ignore) return;
                setStatusCounts(counts);
                const pages = Math.max(1, data.totalPages);
                if (currentPage > pages) { // 마지막 페이지의 주문이 모두 빠졌으면 앞 페이지로 이동
                    setCurrentPage(pages);
                    return;
                }
                setOrders(data.content);
                setTotalCount(data.totalElements);
                setTotalPages(pages);
                setLoading(false);
            })
            .catch(() => {
                if (ignore) return;
                setLoadError(true);
                setLoading(false);
            });
        return () => { ignore = true; };
    }, [searchTerm, status, currentPage, brandId, reloadKey]);

    useEffect(() => () => clearTimeout(debounceRef.current), []);

    const totalOrders = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);

    // 날짜별 그룹핑
    const pagedGroups = useMemo(() => {
        const map = new Map();
        orders.forEach(order => {
            const key = formatDateKey(order.orderDate);
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(order);
        });
        return Array.from(map.entries()).map(([date, orders]) => ({ date, orders }));
    }, [orders]);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setInputValue(value);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            setSearchTerm(value.trim());
            setCurrentPage(1);
        }, 400);
    };

    const handleFilterChange = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const handleStatusUpdate = (order, newStatus) => {
        UpdateOrderStatus({ id: order.id, status: newStatus })
            .then(reload)
            .catch(err => {
                toast.error(err.response?.data?.msg || '상태 변경에 실패했습니다.');
            });
    };

    const handleRegisterShipping = (order) => {
        const trackingNumber = trackingInputs[order.id]?.trim();
        if (!trackingNumber) { toast.warn('운송장 번호를 입력해주세요.'); return; }
        RegisterShipping({ id: order.id, trackingNumber })
            .then(() => {
                reload();
                setTrackingInputs(prev => ({ ...prev, [order.id]: '' }));
                toast.success('발송 등록이 완료되었습니다.');
            })
            .catch(err => toast.error(err.response?.data?.msg || '발송 등록에 실패했습니다.'));
    };

    const handleConfirmCancel = () => {
        const id = cancelTarget;
        setCancelTarget(null);
        CancelOrder(id)
            .then(res => {
                const { status } = res.data;
                reload();
                if (status === ORDER_STATUS.CANCELLED) toast.success('주문이 취소되고 환불되었습니다.');
                else toast.info('환불 결과를 확인하고 있습니다. 잠시 후 자동으로 처리됩니다.');
            })
            .catch(err => {
                toast.error(err.response?.data?.msg || '주문 취소 결과를 확인하지 못했습니다. 목록을 확인해주세요.');
                reload();
            });
    };

    const handleDelete = (orderId) => {
        setConfirmTarget(orderId);
    };

    const handleConfirmDelete = () => {
        DeleteOrder(confirmTarget)
            .then(() => {
                toast.success('주문이 삭제되었습니다.');
                setConfirmTarget(null);
                reload();
            })
            .catch(err => {
                toast.error(err.response?.data?.msg || '삭제에 실패했습니다.');
                setConfirmTarget(null);
            });
    };

    // 화면에 보이는 10건이 아니라 현재 검색·상태 조건에 맞는 주문 전체를 내보낸다
    const handleExportExcel = async () => {
        setExporting(true);
        let allOrders;
        try {
            allOrders = await ListAllOrders(brandId, { keyword: searchTerm, status });
        } catch {
            toast.error('주문을 불러오지 못해 엑셀을 만들지 못했습니다.');
            return;
        } finally {
            setExporting(false);
        }
        if (allOrders.length === 0) { toast.warn('내보낼 주문이 없습니다.'); return; }
        const rows = allOrders.map(o => ({
            '주문번호': o.id,
            '주문일': o.orderDate ? o.orderDate.substring(0, 10) : '',
            '주문자 ID': o.userId,
            '주문자명': o.userNm,
            '수령인': o.recipientName,
            '수령인 연락처': o.recipientPhone,
            '배송지': o.shippingAddress,
            '상품명': o.productNm,
            '사이즈': o.sizeNm || '',
            '수량': o.quantity,
            '상품금액': o.totalPrice,
            '쿠폰할인': o.couponDiscount || 0,
            '포인트사용': o.usedPoint || 0,
            '실결제금액': o.actualPayment ?? o.totalPrice,
            '상태': getOrderStatusInfo(o.status).label,
            '운송장번호': o.trackingNumber || '',
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, '주문목록');
        const today = new Date().toISOString().substring(0, 10);
        XLSX.writeFile(wb, `주문목록_${today}.xlsx`);
    };

    return (
        <div className="order-management">
            <ConfirmModal
                isOpen={confirmTarget !== null}
                title="주문을 삭제하시겠습니까?"
                message="주문 관리 목록에서 사라지고, 화면에서 되돌릴 수 없습니다. 고객의 구매 내역과 매출, 리뷰는 유지됩니다."
                confirmText="삭제"
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmTarget(null)}
            />
            <ConfirmModal
                isOpen={cancelTarget !== null}
                title="주문 취소"
                message="결제 금액이 환불되고 재고, 쿠폰, 포인트가 복원됩니다. 취소하시겠습니까?"
                confirmText="주문 취소"
                cancelText="닫기"
                onConfirm={handleConfirmCancel}
                onCancel={() => setCancelTarget(null)}
            />
            {/* 요약 카드 (클릭 시 필터) */}
            <div className="order-summary-cards">
                <button
                    className={`order-summary-card order-summary-total ${statusFilter === '전체' ? 'order-summary-active' : ''}`}
                    onClick={() => handleFilterChange('전체')}
                >
                    <p className="order-summary-label">전체 주문</p>
                    <p className="order-summary-value">{totalOrders}</p>
                </button>
                {Object.entries(ORDER_STATUS_INFO).map(([key, { label, color }]) => (
                    <button
                        className={`order-summary-card ${statusFilter === key ? 'order-summary-active' : ''}`}
                        key={key}
                        onClick={() => handleFilterChange(key)}
                    >
                        <p className="order-summary-label">{label}</p>
                        <p className="order-summary-value" style={{ color }}>{statusCounts[key] || 0}</p>
                    </button>
                ))}
            </div>

            {/* 검색 */}
            <div className="admin-toolbar">
                <AdminSearch
                    value={inputValue}
                    onChange={handleSearchChange}
                    placeholder="주문번호, 상품명, 주문자명, 수령인 검색"
                />
                <button className="admin-btn admin-btn--secondary" onClick={handleExportExcel} disabled={exporting}>
                    <Download className="w-4 h-4" />
                    {exporting ? '만드는 중...' : '엑셀 다운로드'}
                </button>
            </div>

            {/* 날짜별 주문 목록 */}
            <div className="order-list">
                {loadError ? (
                    <div className="order-empty">주문을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.</div>
                ) : loading && orders.length === 0 ? (
                    <div className="order-empty">주문 데이터를 불러오는 중...</div>
                ) : pagedGroups.length === 0 ? (
                    <div className="order-empty">{searchTerm || status ? '검색 결과가 없습니다.' : '주문이 없습니다.'}</div>
                ) : (
                    pagedGroups.map((group) => (
                        <div className="order-date-group" key={group.date}>
                            <div className="order-date-header">
                                <span className="order-date-text">{formatDate(group.date)}</span>
                                <span className="order-date-count">{group.orders.length}건</span>
                            </div>

                            <div className="order-date-items">
                                {group.orders.map((order) => {
                                    const statusInfo = getOrderStatusInfo(order.status);
                                    return (
                                        <div
                                            className={`order-item ${expandedOrder === order.id ? 'expanded' : ''}`}
                                            key={order.id}
                                        >
                                            {/* 주문 메인 행 */}
                                            <div
                                                className="order-item-main"
                                                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                                            >
                                                <div className="order-item-product">
                                                    <div className="order-item-thumb">
                                                        {order.productImgPath ? (
                                                            <img src={order.productImgPath} alt={order.productNm} className="order-item-thumb-img" />
                                                        ) : (
                                                            <div className="order-item-thumb-placeholder">
                                                                <Package className="w-5 h-5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="order-item-product-info">
                                                        <span className="order-item-name">
                                                            {order.productNm}
                                                            {order.sizeNm && <span className="order-item-size-badge">{order.sizeNm}</span>}
                                                        </span>
                                                        <span className="order-item-price">
                                                            ₩{order.totalPrice?.toLocaleString()}
                                                            {order.quantity > 1 && (
                                                                <span className="order-item-qty"> ({order.quantity}개)</span>
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="order-item-buyer">
                                                    <User className="w-3.5 h-3.5" />
                                                    <span>{order.recipientName}</span>
                                                </div>

                                                <div className="order-item-status">
                                                    <StatusBadge size="md" color={statusInfo.color} icon={getStatusIcon(order.status)}>
                                                        {statusInfo.label}
                                                    </StatusBadge>
                                                </div>

                                                <div className="order-item-meta">
                                                    <span className="order-item-id">#{order.id}</span>
                                                    <ChevronDown className={`order-item-chevron ${expandedOrder === order.id ? 'rotated' : ''}`} />
                                                </div>
                                            </div>

                                            {/* 확장 상세 */}
                                            {expandedOrder === order.id && (
                                                <div className="order-item-detail">
                                                    <div className="order-detail-grid">
                                                        {/* 수령인 정보 */}
                                                        <div className="order-detail-section">
                                                            <h4 className="order-detail-title">수령인 정보</h4>
                                                            <div className="order-detail-rows">
                                                                <div className="order-detail-row">
                                                                    <User className="w-4 h-4" />
                                                                    <span>{order.recipientName}</span>
                                                                </div>
                                                                <div className="order-detail-row">
                                                                    <Phone className="w-4 h-4" />
                                                                    <span>{order.recipientPhone}</span>
                                                                </div>
                                                                <div className="order-detail-row">
                                                                    <MapPin className="w-4 h-4" />
                                                                    <span>{order.shippingAddress}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* 상품 정보 */}
                                                        <div className="order-detail-section">
                                                            <h4 className="order-detail-title">상품 정보</h4>
                                                            <div className="order-detail-rows">
                                                                <div className="order-detail-row">
                                                                    <span className="order-detail-label">주문자</span>
                                                                    <span>{order.userNm} ({order.userId})</span>
                                                                </div>
                                                                <div className="order-detail-row">
                                                                    <span className="order-detail-label">상품명</span>
                                                                    <span>{order.productNm}</span>
                                                                </div>
                                                                {order.sizeNm && (
                                                                    <div className="order-detail-row">
                                                                        <span className="order-detail-label">사이즈</span>
                                                                        <span className="order-detail-size">{order.sizeNm}</span>
                                                                    </div>
                                                                )}
                                                                <div className="order-detail-row">
                                                                    <span className="order-detail-label">수량</span>
                                                                    <span>{order.quantity}개</span>
                                                                </div>
                                                                <div className="order-detail-row">
                                                                    <span className="order-detail-label">상품금액</span>
                                                                    <span>₩{order.totalPrice?.toLocaleString()}</span>
                                                                </div>
                                                                {order.couponDiscount > 0 && (
                                                                    <div className="order-detail-row order-detail-discount">
                                                                        <span className="order-detail-label">쿠폰 할인</span>
                                                                        <span>− ₩{order.couponDiscount?.toLocaleString()}</span>
                                                                    </div>
                                                                )}
                                                                {order.usedPoint > 0 && (
                                                                    <div className="order-detail-row order-detail-discount">
                                                                        <span className="order-detail-label">포인트 사용</span>
                                                                        <span>− {order.usedPoint?.toLocaleString()}P</span>
                                                                    </div>
                                                                )}
                                                                <div className="order-detail-row order-detail-total">
                                                                    <span className="order-detail-label">실결제금액</span>
                                                                    <span>₩{(order.actualPayment ?? order.totalPrice)?.toLocaleString()}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* 발송 등록 - 결제완료 상태일 때만 표시 */}
                                                        {order.status === ORDER_STATUS.PAYMENT_COMPLETE && (
                                                            <div className="order-detail-section order-shipping-register">
                                                                <h4 className="order-detail-title">발송 등록</h4>
                                                                <div className="order-shipping-input-row">
                                                                    <input
                                                                        type="text"
                                                                        className="order-tracking-input"
                                                                        placeholder="운송장 번호 입력"
                                                                        value={trackingInputs[order.id] || ''}
                                                                        onChange={e => setTrackingInputs(prev => ({ ...prev, [order.id]: e.target.value }))}
                                                                        onKeyDown={e => e.key === 'Enter' && handleRegisterShipping(order)}
                                                                    />
                                                                    <button
                                                                        className="order-shipping-btn"
                                                                        onClick={() => handleRegisterShipping(order)}
                                                                    >
                                                                        발송 등록
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* 배송 상태 관리 (단계는 표시만 한다. 배송중은 운송장 번호를 등록하면 바뀐다) */}
                                                        <div className="order-detail-section">
                                                            <h4 className="order-detail-title">배송 상태 관리</h4>
                                                            <div className="order-status-track">
                                                                {ORDER_STATUS_FLOW.map((statusKey, i) => {
                                                                    const currentIdx = ORDER_STATUS_FLOW.indexOf(order.status);
                                                                    const isActive = i <= currentIdx && order.status !== ORDER_STATUS.CANCELLED;
                                                                    const info = ORDER_STATUS_INFO[statusKey];
                                                                    return (
                                                                        <div
                                                                            className={`order-status-step ${isActive ? 'active' : ''}`}
                                                                            key={statusKey}
                                                                        >
                                                                            <div className="order-status-dot" style={isActive ? { backgroundColor: info.color } : {}} />
                                                                            <span className="order-status-step-label">{info.label}</span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                            {order.status === ORDER_STATUS.CANCELLED && (
                                                                <div className="order-cancelled-badge">
                                                                    주문 취소됨{order.cancelReason && ` · 사유: ${order.cancelReason}`}
                                                                </div>
                                                            )}
                                                            <div className="flex gap-2 mt-3">
                                                                {order.status === ORDER_STATUS.SHIPPING && (
                                                                    <button
                                                                        className="text-xs px-3 py-1.5 bg-green-50 text-green-600 border border-green-200 rounded-md hover:bg-green-100 transition-colors"
                                                                        onClick={() => handleStatusUpdate(order, ORDER_STATUS.DELIVERED)}
                                                                    >
                                                                        배송완료
                                                                    </button>
                                                                )}
                                                                {order.status === ORDER_STATUS.PAYMENT_COMPLETE && (
                                                                    <button
                                                                        className="text-xs px-3 py-1.5 bg-red-50 text-red-500 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
                                                                        onClick={() => setCancelTarget(order.id)}
                                                                    >
                                                                        주문 취소
                                                                    </button>
                                                                )}
                                                                {can(user, PERMISSION.ORDER_DELETE) && [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.status) && (
                                                                    <button
                                                                        className="text-xs px-3 py-1.5 bg-gray-50 text-gray-500 border border-gray-200 rounded-md hover:bg-gray-100 transition-colors"
                                                                        onClick={() => handleDelete(order.id)}
                                                                    >
                                                                        주문 삭제
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* 페이징 */}
            {!loadError && totalCount > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={PAGE_SIZE}
                    onPageChange={setCurrentPage}
                />
            )}
        </div>
    );
};

export default OrderManagement;
