import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from '../../../components/user/header/Header';
import AuthModal from '../auth/AuthPage';
import { ListUserBrand } from '../../../api/user/brand';
import { brands as dummyBrands } from '../../../mocks/mockData';
import "../../../App.css";
import "./BrandListPage.css";

const PAGE_SIZE = 12;

// 백엔드 응답이 비었거나 실패하면 더미 브랜드를 표시
// 실제 데이터만 보여주려면 false로 변경
const USE_DUMMY_FALLBACK = true;

// 더미 브랜드를 검색어로 거르고 페이지 단위로 자름 (Page 응답 형태로 반환)
const getDummyPage = (keyword, page) => {
  const kw = (keyword || '').trim().toLowerCase();
  const list = kw
    ? dummyBrands.filter(b => (b.brandNm || '').toLowerCase().includes(kw))
    : dummyBrands;
  return {
    content: list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    totalElements: list.length,
    last: (page + 1) * PAGE_SIZE >= list.length,
  };
};

// 브랜드 전체 목록 (/brand)
function BrandListPage() {
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [brands, setBrands] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const loadingRef = useRef(false);
  const usingDummyRef = useRef(false);
  const observerRef = useRef(null);
  const debounceRef = useRef(null);

  // 첫 페이지 로드 (검색어 변경 시 리셋)
  useEffect(() => {
    setBrands([]);
    setPage(0);
    setHasMore(true);
    setLoading(true);
    loadingRef.current = true;
    usingDummyRef.current = false;

    const applyPage = (data) => {
      setBrands(data.content || []);
      setTotalCount(data.totalElements || 0);
      setHasMore(!data.last);
    };
    const showDummy = () => {
      if (!USE_DUMMY_FALLBACK) return;
      usingDummyRef.current = true;
      applyPage(getDummyPage(searchTerm, 0));
    };

    ListUserBrand(searchTerm, 0, PAGE_SIZE)
      .then(res => {
        const data = res.data || {};
        // 검색어 없이 비어 있으면(백엔드에 브랜드 없음) 더미로 대체
        // 검색 결과가 없는 경우는 실제 결과(없음)를 그대로 보여줌
        if ((data.content || []).length === 0 && !searchTerm && USE_DUMMY_FALLBACK) { showDummy(); return; }
        applyPage(data);
      })
      .catch(showDummy)
      .finally(() => {
        setLoading(false);
        loadingRef.current = false;
      });
  }, [searchTerm]);

  // 다음 페이지 로드
  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMore) return;

    const nextPage = page + 1;
    setPage(nextPage);
    loadingRef.current = true;

    if (usingDummyRef.current) {
      const data = getDummyPage(searchTerm, nextPage);
      setBrands(prev => [...prev, ...data.content]);
      setHasMore(!data.last);
      loadingRef.current = false;
      return;
    }

    ListUserBrand(searchTerm, nextPage, PAGE_SIZE)
      .then(res => {
        const data = res.data || {};
        setBrands(prev => [...prev, ...(data.content || [])]);
        setHasMore(!data.last);
      })
      .catch(() => setHasMore(false))
      .finally(() => {
        loadingRef.current = false;
      });
  }, [page, hasMore, searchTerm]);

  // 하단 감지 시 다음 페이지 로드
  const sentinelRef = useCallback(node => {
    if (observerRef.current) observerRef.current.disconnect();
    if (!node) return;
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMore();
    }, { threshold: 0.1 });
    observerRef.current.observe(node);
  }, [loadMore]);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setSearchTerm(value.trim()), 400);
  };

  const handleClearSearch = () => {
    clearTimeout(debounceRef.current);
    setInputValue("");
    setSearchTerm("");
  };

  return (
    <div className="app">
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      <div className="brand-list-header">
        <h1 className="brand-list-title">BRAND</h1>
      </div>

      {/* 개수 + 검색 */}
      <div className="brand-list-toolbar">
        <span className="brand-list-count">브랜드 {totalCount.toLocaleString()}개</span>
        <div className="brand-list-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="브랜드명으로 검색"
            value={inputValue}
            onChange={handleInputChange}
          />
          {inputValue && (
            <button className="brand-list-search-clear" onClick={handleClearSearch} aria-label="검색어 지우기">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 브랜드 카드 */}
      {loading && brands.length === 0 ? (
        <div className="brand-list-empty"><p>브랜드를 불러오는 중...</p></div>
      ) : (
        <>
          <div className="brand-list-grid">
            {brands.map(brand => (
              <button key={brand.id} className="brand-list-card" onClick={() => navigate(`/brand/${brand.id}`)}>
                <div className="brand-list-banner">
                  {brand.bannerImgPath && <img src={brand.bannerImgPath} alt="" />}
                </div>
                <div className="brand-list-logo">
                  {brand.imgPath
                    ? <img src={brand.imgPath} alt={brand.brandNm} />
                    : <span>{brand.brandNm?.charAt(0)}</span>}
                </div>
                <div className="brand-list-info">
                  <span className="brand-list-name">{brand.brandNm}</span>
                  {brand.brandLocation && <span className="brand-list-location">{brand.brandLocation}</span>}
                  {brand.brandDc && <p className="brand-list-desc">{brand.brandDc}</p>}
                </div>
              </button>
            ))}
          </div>

          {hasMore && brands.length > 0 && <div ref={sentinelRef} style={{ height: '40px' }} />}
        </>
      )}

      {!loading && brands.length === 0 && (
        <div className="brand-list-empty">
          <p>{searchTerm ? `"${searchTerm}" 검색 결과가 없습니다.` : '등록된 브랜드가 없습니다.'}</p>
        </div>
      )}
    </div>
  );
}

export default BrandListPage;
