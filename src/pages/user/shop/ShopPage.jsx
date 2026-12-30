import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from '../../../components/user/header/Header';
import AuthModal from '../auth/AuthPage';
import ProductCard from '../../../components/user/card/ProductCard';
import SubTabs from '../../../components/user/tabs/SubTabs';
import { ListProduct, ListShopCategory } from '../../../api/user/product';
import { GetWishlistProductIds } from '../../../api/user/wishlist';
import { RecommendAiProducts } from '../../../api/user/recommend';
import { useAuth } from '../../../store/context/UserContext';
import { usePageSnapshot } from '../../../utils/pageSnapshot';
import "../../../App.css";
import "./ShopPage.css";

const PAGE_SIZE = 15;

const CATEGORY_KOR = {
  TOP: '상의', BOTTOM: '하의', OUTER: '아우터',
  DRESS: '원피스', SHOES: '신발', BAG: '가방',
};

// 하위 탭: 전체 + 상품이 있는 카테고리 + AI 추천
const AI_TAB = 'AI';
const SHOW_AI_TAB = false; // AI 추천 탭 숨김. 다시 보이게 하려면 true

// AI 추천 상품이 이보다 적으면 상품 대신 "정보 부족" 안내를 보여준다
const MIN_AI_PRODUCTS = 5;

// 정렬 (value는 백엔드 sortBy 값)
const SORT_OPTIONS = [
  { value: 'popular', label: '인기순' },
  { value: 'latest', label: '신상품순' },
  { value: 'priceAsc', label: '낮은가격순' },
  { value: 'priceDesc', label: '높은가격순' },
];

function ShopPage() {
  const { user } = useAuth();
  // 상품을 보고 뒤로 오면 보던 목록과 스크롤 위치를 그대로 복원
  const { restored, save } = usePageSnapshot();
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState(restored?.searchQuery ?? "");
  const [inputValue, setInputValue] = useState(restored?.searchQuery ?? "");
  const [showAuthModal, setShowAuthModal] = useState(false);
  // 메인 바로가기에서 /shop?category=TOP 처럼 들어오면 해당 카테고리 선택 ('' = 전체)
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(
    restored?.selectedCategory ?? searchParams.get('category') ?? ''
  );
  const [categories, setCategories] = useState(restored?.categories ?? []); // [{ name: 'TOP', korName: '상의' }]
  // 메인 "신상품 더보기"에서 /shop?sort=latest 처럼 들어오면 해당 정렬 선택
  const initialSort = searchParams.get('sort');
  const [sort, setSort] = useState(
    restored?.sort ?? (SORT_OPTIONS.some(o => o.value === initialSort) ? initialSort : 'popular')
  );
  const [products, setProducts] = useState(restored?.products ?? []);
  const [totalCount, setTotalCount] = useState(restored?.totalCount ?? 0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(restored?.page ?? 0);
  const [hasMore, setHasMore] = useState(restored?.hasMore ?? true);

  // AI 추천 모드
  const [aiMode, setAiMode] = useState(SHOW_AI_TAB && (restored?.aiMode ?? false));
  const [aiProducts, setAiProducts] = useState(restored?.aiProducts ?? []);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [, setAiPage] = useState(0);
  const [aiHasMore, setAiHasMore] = useState(restored?.aiHasMore ?? true);
  const aiLoadingRef = useRef(false);
  const aiObserverRef = useRef(null);
  const aiPageRef = useRef(restored?.aiPage ?? 0);
  const aiHasMoreRef = useRef(restored?.aiHasMore ?? true);

  // 지금 목록이 어떤 조건으로 불러온 것인지 (복원한 목록을 다시 불러오지 않기 위함)
  const listKey = JSON.stringify([searchQuery, selectedCategory, sort]);
  const loadedKeyRef = useRef(restored?.products.length > 0 ? listKey : null);

  const handleGridClick = () => save({
    searchQuery, selectedCategory, categories, sort, products, totalCount, page, hasMore,
    aiMode, aiProducts, aiHasMore, aiPage: aiPageRef.current,
  });

  useEffect(() => {
    ListShopCategory()
      .then(res => {
        const list = res.data || [];
        setCategories(list);
        // 탭에 없는 카테고리로 들어왔으면 전체를 보여준다 (예전 주소의 한글 이름은 코드로 바꿈)
        setSelectedCategory(prev => list.find(c => c.name === prev || c.korName === prev)?.name ?? '');
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    GetWishlistProductIds()
      .then(setWishlistedIds)
      .catch(() => {});
  }, [user]);

  const debounceRef = useRef(null);
  const observerRef = useRef(null);
  const loadingRef = useRef(false);

  const mapProduct = (p) => ({
    id: p.id,
    image: p.images?.length > 0 ? p.images[0].imgPath : '',
    brand: p.brandNm,
    name: p.productNm,
    enName: p.productEnNm,
    price: p.productPrice?.toLocaleString(),
    category: typeof p.category === 'object' ? (p.category?.korName || p.category?.name) : (CATEGORY_KOR[p.category] || p.category),
    reviewCount: p.reviewCount || 0,
    orderCount: p.orderCount || 0,
    _raw: p,
  });

  const mapAiProduct = (p) => ({
    id: p.productId,
    image: p.imgPath || '',
    brand: p.brandNm,
    name: p.productNm,
    enName: null,
    price: p.productPrice?.toLocaleString(),
    category: typeof p.category === 'object' ? (p.category?.korName || p.category?.name) : (CATEGORY_KOR[p.category] || p.category),
    reviewCount: p.reviewCount || 0,
    orderCount: p.orderCount || 0,
    reason: p.reason,
    _raw: { id: p.productId },
  });

  // 첫 페이지 로드 (검색어·카테고리 변경 시 리셋)
  useEffect(() => {
    if (aiMode || loadedKeyRef.current === listKey) return;
    loadedKeyRef.current = listKey;
    setProducts([]);
    setPage(0);
    setHasMore(true);
    setLoading(true);
    loadingRef.current = true;

    ListProduct(searchQuery, selectedCategory || null, 0, PAGE_SIZE, null, sort)
      .then(res => {
        if (loadedKeyRef.current !== listKey) return; // 그사이 조건이 바뀌었으면 버린다
        const data = res.data;
        setTotalCount(data.totalElements || 0);
        setProducts((data.content || []).map(mapProduct));
        setHasMore(!data.last);
      })
      .catch(() => {})
      .finally(() => {
        if (loadedKeyRef.current !== listKey) return;
        setLoading(false);
        loadingRef.current = false;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedCategory, aiMode, sort]);

  // 다음 페이지 로드
  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMore || aiMode) return;

    const nextPage = page + 1;
    setPage(nextPage);
    loadingRef.current = true;

    ListProduct(searchQuery, selectedCategory || null, nextPage, PAGE_SIZE, null, sort)
      .then(res => {
        const data = res.data;
        setProducts(prev => [...prev, ...(data.content || []).map(mapProduct)]);
        setHasMore(!data.last);
      })
      .catch(() => {})
      .finally(() => {
        loadingRef.current = false;
      });
  }, [page, hasMore, searchQuery, selectedCategory, aiMode, sort]);

  // IntersectionObserver — 하단 감지 시 다음 페이지 로드
  const sentinelRef = useCallback(node => {
    if (observerRef.current) observerRef.current.disconnect();
    if (!node) return;

    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMore();
    }, { threshold: 0.1 });

    observerRef.current.observe(node);
  }, [loadMore]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchQuery(value);
    }, 400);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    clearTimeout(debounceRef.current);
    setSearchQuery(inputValue);
  };

  const AI_PAGE_SIZE = 15;

  const loadAiPage = useCallback((page) => {
    if (aiLoadingRef.current) return;
    if (!aiHasMoreRef.current && page > 0) return;
    aiLoadingRef.current = true;
    setAiLoading(true);
    setAiError(false);
    RecommendAiProducts(AI_PAGE_SIZE, page)
      .then(res => {
        const items = (res.data || []).map(mapAiProduct);
        const hasMore = items.length >= AI_PAGE_SIZE;
        setAiProducts(prev => page === 0 ? items : [...prev, ...items]);
        setAiHasMore(hasMore);
        aiHasMoreRef.current = hasMore;
        setAiPage(page);
        aiPageRef.current = page;
      })
      .catch(() => {
        if (page === 0) {
          setAiProducts([]);
          setAiError(true);
        }
        setAiHasMore(false);
        aiHasMoreRef.current = false;
      })
      .finally(() => {
        setAiLoading(false);
        aiLoadingRef.current = false;
      });
  }, []);

  // 로그아웃 상태로 AI 탭을 보다가 로그인하면 그때 조회
  useEffect(() => {
    if (user && aiMode && aiProducts.length === 0 && aiHasMoreRef.current) loadAiPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAiClick = () => {
    if (aiMode) return;
    if (!user) {
      setAiMode(true);
      return;
    }
    setAiMode(true);
    setAiProducts([]);
    setAiPage(0);
    setAiHasMore(true);
    aiPageRef.current = 0;
    aiHasMoreRef.current = true;
    loadAiPage(0);
  };

  const aiSentinelRef = useCallback(node => {
    if (aiObserverRef.current) {
      aiObserverRef.current.disconnect();
      aiObserverRef.current = null;
    }
    if (!node) return;
    aiObserverRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && aiHasMoreRef.current && !aiLoadingRef.current) {
        loadAiPage(aiPageRef.current + 1);
      }
    }, { threshold: 0.1 });
    aiObserverRef.current.observe(node);
  }, [loadAiPage]);

  const isAiActive = aiMode;

  return (
    <div className="app">
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      {/* 페이지 제목 + 하위 탭 */}
      <div className="shop-header">
        <h1 className="shop-title">SHOP</h1>
      </div>
      <SubTabs
        tabs={[
          { value: '', label: '전체' },
          ...categories.map(c => ({ value: c.name, label: c.korName })),
          ...(SHOW_AI_TAB ? [{ value: AI_TAB, label: 'AI 추천' }] : []),
        ]}
        active={isAiActive ? AI_TAB : selectedCategory}
        onChange={(value) => {
          if (value === AI_TAB) { handleAiClick(); return; }
          setAiMode(false);
          setSelectedCategory(value);
        }}
      />

      {/* AI 추천 모드 */}
      {isAiActive ? (
        <>
          {!user ? (
            <div className="shop-ai-login-required">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              <p className="shop-ai-login-title">로그인 후 사용 가능합니다</p>
              <p className="shop-ai-login-desc">로그인하면 취향을 분석해 딱 맞는 상품을 추천해드려요</p>
              <button className="shop-ai-login-btn" onClick={() => { setAiMode(false); setShowAuthModal(true); }}>
                로그인하기
              </button>
            </div>
          ) : (
          <>
          <div className="shop-toolbar">
            <span className="shop-ai-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              취향 분석 기반 AI 맞춤 추천
            </span>
          </div>

          {aiProducts.length === 0 && aiHasMore && !aiError ? (
            <div className="shop-empty"><p>AI가 상품을 분석 중이에요...</p></div>
          ) : aiError ? (
            <div className="shop-empty"><p>추천 상품을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.</p></div>
          ) : aiProducts.length < MIN_AI_PRODUCTS ? (
            <div className="shop-ai-login-required">
              <p className="shop-ai-login-title">아직은 정보가 부족해요</p>
              <p className="shop-ai-login-desc">상품을 둘러보거나 찜하면 취향에 맞는 상품을 추천해드려요</p>
            </div>
          ) : (
            <>
              <div className="shop-grid" onClickCapture={handleGridClick}>
                {aiProducts.map((product) => (
                  <div key={product.id} className="shop-ai-card-wrap">
                    <ProductCard product={product} isWished={wishlistedIds.includes(product.id)} />
                  </div>
                ))}
              </div>
              {aiHasMore && (
                <div ref={aiSentinelRef} className="shop-scroll-sentinel">
                  {aiLoading && <div className="shop-spinner" />}
                </div>
              )}
            </>
          )}
          </>
          )}
        </>
      ) : (
        <>
          {/* 상품 수 + 검색 + 정렬 */}
          <div className="shop-toolbar">
            <span className="shop-count">상품 {totalCount.toLocaleString()}개</span>
            <div className="shop-toolbar-right">
              <form onSubmit={handleSearch} className="shop-search-form">
                <svg className="shop-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  className="shop-search-input"
                  placeholder="브랜드, 상품명 검색"
                  value={inputValue}
                  onChange={handleInputChange}
                />
              </form>
              <div className="shop-sort">
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`shop-sort-btn ${sort === opt.value ? 'active' : ''}`}
                    onClick={() => setSort(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 상품 그리드 */}
          {loading && products.length === 0 ? (
            <div className="shop-empty"><p>상품을 불러오는 중...</p></div>
          ) : (
            <>
              <div className="shop-grid" onClickCapture={handleGridClick}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} isWished={wishlistedIds.includes(product.id)} />
                ))}
              </div>

              {hasMore && products.length > 0 && (
                <div ref={sentinelRef} className="shop-scroll-sentinel">
                  <div className="shop-spinner" />
                </div>
              )}
            </>
          )}

          {!loading && products.length === 0 && (
            <div className="shop-empty">
              <p>검색 결과가 없습니다.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ShopPage;
