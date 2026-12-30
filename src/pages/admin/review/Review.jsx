import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { AdminListReviewProduct, AdminListProductReview, AdminDeleteReview } from '../../../api/admin/review';
import { toast } from 'react-toastify';
import ConfirmModal from '../../../components/common/Modal/ConfirmModal';
import Pagination from '../../../components/common/Pagination/Pagination';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import './Review.css';
import AdminSearch from '../../../components/admin/AdminSearch/AdminSearch';
import { can, PERMISSION } from '../../../constants/adminPermission';

const CATEGORY_KOR = {
  TOP: '상의', BOTTOM: '하의', OUTER: '아우터',
  DRESS: '원피스', SHOES: '신발', BAG: '가방',
};

const PRODUCT_PAGE_SIZE = 10;
const REVIEW_PAGE_SIZE = 10;

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};

const Stars = ({ rating, size = 14 }) => (
  <span className="review-stars">
    {Array.from({ length: 5 }, (_, i) => (
      <span key={i} style={{ color: i < rating ? '#f5a623' : '#e0e0e0', fontSize: size }}>★</span>
    ))}
  </span>
);

// 리뷰 상세 패널
const ReviewPanel = ({ productId, canDelete }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const load = useCallback((p) => {
    setLoading(true);
    setLoadError(false);
    AdminListProductReview(productId, p, REVIEW_PAGE_SIZE)
      .then(res => {
        const data = res.data;
        setReviews(data.content || []);
        setTotalElements(data.totalElements || 0);
        setTotalPages(data.totalPages || 0);
        setPage(p);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [productId]);

  const handleDelete = (reviewId) => {
    setConfirmTarget(reviewId);
  };

  const handleConfirmDelete = () => {
    AdminDeleteReview(confirmTarget)
      .then(() => {
        toast.success('리뷰가 삭제되었습니다.');
        setConfirmTarget(null);
        // 페이지의 마지막 리뷰를 삭제했으면 이전 페이지로 이동
        load(reviews.length === 1 && page > 0 ? page - 1 : page);
      })
      .catch(() => {
        toast.error('삭제에 실패했습니다.');
        setConfirmTarget(null);
      });
  };

  useEffect(() => { load(0); }, [load]);

  if (loading) return <div className="review-panel-empty">불러오는 중...</div>;

  if (loadError) return <div className="review-panel-empty">리뷰를 불러오지 못했습니다.</div>;

  if (totalElements === 0) return (
    <div className="review-panel-empty">아직 등록된 리뷰가 없습니다.</div>
  );

  const avgRating = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;

  const distribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));


  return (
    <div className="review-panel">
      <ConfirmModal
        isOpen={confirmTarget !== null}
        message="이 리뷰를 삭제하시겠습니까?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      {/* 이미지 라이트박스 */}
      {lightboxSrc && (
        <div className="review-lightbox-overlay" onClick={() => setLightboxSrc(null)}>
          <div className="review-lightbox-box" onClick={e => e.stopPropagation()}>
            <button className="review-lightbox-close" onClick={() => setLightboxSrc(null)}>×</button>
            <img src={lightboxSrc} alt="리뷰 이미지" className="review-lightbox-img" />
          </div>
        </div>
      )}
      {/* 요약 */}
      <div className="review-panel-summary">
        <div className="review-panel-avg-box">
          <div className="review-panel-score">{avgRating.toFixed(1)}</div>
          <Stars rating={Math.round(avgRating)} size={22} />
          <div className="review-panel-total-count">총 {totalElements}개 리뷰</div>
        </div>

        <div className="review-panel-dist">
          {distribution.map(({ star, count }) => (
            <div key={star} className="review-panel-dist-row">
              <span className="review-panel-dist-label">{star}점</span>
              <div className="review-panel-dist-bar-wrap">
                <div
                  className="review-panel-dist-bar"
                  style={{ width: reviews.length > 0 ? `${(count / reviews.length) * 100}%` : '0%' }}
                />
              </div>
              <span className="review-panel-dist-count">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 리뷰 목록 */}
      <div className="review-panel-list">
        {reviews.map(review => (
          <div key={review.id} className="review-panel-item">
            <div className="review-panel-item-header">
              <span className="review-panel-item-user">{review.userNm}</span>
              <Stars rating={review.rating} size={13} />
              <span className="review-panel-item-date">
                {formatDate(review.createdDate || review.createdAt)}
              </span>
              {canDelete && (
                <button
                  className="review-panel-delete-btn"
                  onClick={() => handleDelete(review.id)}
                  title="리뷰 삭제"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            <p className="review-panel-item-content">{review.content}</p>
            {review.imgPaths?.length > 0 && (
              <div className="review-panel-item-images">
                {review.imgPaths.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`리뷰 이미지 ${i + 1}`}
                    className="review-panel-item-thumb"
                    onClick={() => setLightboxSrc(src)}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 페이지네이션 (서버 page는 0부터, Pagination은 1부터) */}
      {totalPages > 1 && (
        <Pagination
          currentPage={page + 1}
          totalPages={totalPages}
          totalCount={totalElements}
          pageSize={REVIEW_PAGE_SIZE}
          onPageChange={(num) => load(num - 1)}
        />
      )}
    </div>
  );
};

// 메인 컴포넌트
const ReviewManagement = ({ user }) => {
  const canDeleteReview = can(user, PERMISSION.REVIEW_DELETE);

  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const debounceRef = useRef(null);

  const totalPages = Math.ceil(totalProducts / PRODUCT_PAGE_SIZE);

  const loadProducts = useCallback((keyword, page) => {
    setLoading(true);
    setLoadError(false);
    AdminListReviewProduct(keyword, page, PRODUCT_PAGE_SIZE)
      .then(res => {
        setProducts(res.data.content || []);
        setTotalProducts(res.data.totalElements || 0);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadProducts(searchTerm, currentPage);
  }, [searchTerm, currentPage, loadProducts]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchTerm(val);
      setCurrentPage(0);
      setSelectedProductId(null);
    }, 400);
  };

  const handleRowClick = (productId) => {
    setSelectedProductId(prev => prev === productId ? null : productId);
  };


  return (
    <div className="review-mgmt">
      {/* 툴바 */}
      <div className="admin-toolbar">
        <AdminSearch
          value={inputValue}
          onChange={handleSearchChange}
          placeholder="상품명, 브랜드 검색"
        />
        <span className="review-mgmt-count">전체 상품 {totalProducts}개</span>
      </div>

      {/* 상품 테이블 */}
      <div className="review-mgmt-table-wrap">
        <table className="review-mgmt-table">
          <thead>
            <tr>
              <th>상품</th>
              <th>브랜드</th>
              <th>카테고리</th>
              <th>가격</th>
              <th>리뷰</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="review-mgmt-empty">불러오는 중...</td>
              </tr>
            ) : loadError ? (
              <tr>
                <td colSpan={5} className="review-mgmt-empty">상품을 불러오지 못했습니다.</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="review-mgmt-empty">
                  {searchTerm ? '검색 결과가 없습니다.' : '등록된 상품이 없습니다.'}
                </td>
              </tr>
            ) : (
              products.map(product => (
                <React.Fragment key={product.id}>
                  <tr
                    className={`review-mgmt-row ${selectedProductId === product.id ? 'selected' : ''}`}
                    onClick={() => handleRowClick(product.id)}
                  >
                    <td>
                      <div className="review-mgmt-product-cell">
                        {product.images?.[0]?.imgPath ? (
                          <img
                            src={product.images[0].imgPath}
                            alt={product.productNm}
                            className="review-mgmt-product-img"
                          />
                        ) : (
                          <div className="review-mgmt-product-img-placeholder" />
                        )}
                        <span className="review-mgmt-product-name">{product.productNm}</span>
                        {product.deleted
                          ? <StatusBadge tone="danger">삭제됨</StatusBadge>
                          : product.hidden && <StatusBadge>숨김</StatusBadge>}
                      </div>
                    </td>
                    <td>{product.brandNm}</td>
                    <td>
                      <span className="review-mgmt-badge">
                        {typeof product.category === 'object' ? (product.category?.korName || product.category?.name) : (CATEGORY_KOR[product.category] || product.category)}
                      </span>
                    </td>
                    <td>{product.productPrice?.toLocaleString()}원</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                        {product.reviewCount > 0 && (
                          <span className="review-mgmt-count-badge">{product.reviewCount}개</span>
                        )}
                        <button className="review-mgmt-toggle-btn">
                          {selectedProductId === product.id
                            ? <ChevronUp size={16} />
                            : <ChevronDown size={16} />
                          }
                          <span>{selectedProductId === product.id ? '접기' : '보기'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  {selectedProductId === product.id && (
                    <tr className="review-mgmt-detail-row">
                      <td colSpan={5}>
                        <ReviewPanel productId={product.id} canDelete={canDeleteReview} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 (서버 page는 0부터, Pagination은 1부터) */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage + 1}
          totalPages={totalPages}
          totalCount={totalProducts}
          pageSize={PRODUCT_PAGE_SIZE}
          onPageChange={(num) => setCurrentPage(num - 1)}
        />
      )}
    </div>
  );
};

export default ReviewManagement;
