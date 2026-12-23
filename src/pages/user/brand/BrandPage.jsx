import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import Navbar from '../../../components/user/header/Header';
import AuthModal from '../auth/AuthPage';
import ProductCard from '../../../components/user/card/ProductCard';
import SubTabs from '../../../components/user/tabs/SubTabs';
import { GetBrand } from '../../../api/user/brand';
import { ListProduct } from '../../../api/user/product';
import { GetWishlistProductIds } from '../../../api/user/wishlist';
import { useAuth } from '../../../store/context/UserContext';
import { brands as dummyBrands, products as dummyProducts } from '../../../mocks/mockData';
import "../../../App.css";
import "./BrandPage.css";

const PAGE_SIZE = 12;

// 백엔드 호출이 실패하면 더미 브랜드/상품을 표시 (브랜드 목록의 더미 카드에서 들어온 경우 등)
// 실제 데이터만 보여주려면 false로 변경
const USE_DUMMY_FALLBACK = true;

// 더미 상품을 브랜드/카테고리로 거르고 페이지 단위로 자름 (Page 응답 형태로 반환)
const getDummyProductPage = (brandId, category, page) => {
  const list = dummyProducts.filter(p =>
    String(p.brandId) === String(brandId) && (!category || p.category?.name === category));
  return {
    content: list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    last: (page + 1) * PAGE_SIZE >= list.length,
  };
};

const CATEGORIES = [
  { value: '', label: '전체' },
  { value: 'TOP', label: '상의' },
  { value: 'BOTTOM', label: '하의' },
  { value: 'OUTER', label: '아우터' },
  { value: 'DRESS', label: '원피스/세트' },
  { value: 'SHOES', label: '신발' },
  { value: 'BAG', label: '가방' },
];

function BrandPage() {
  const { brandId } = useParams();
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  const loadingRef = useRef(false);
  const usingDummyRef = useRef(false);
  const observerRef = useRef(null);

  const mapProduct = (p) => ({
    id: p.id,
    image: p.images?.length > 0 ? p.images[0].imgPath : '',
    brand: p.brandNm,
    name: p.productNm,
    enName: p.productEnNm,
    price: p.productPrice?.toLocaleString(),
    _raw: p,
  });

  // 브랜드 정보 로드
  useEffect(() => {
    GetBrand(brandId)
      .then(res => setBrand(res.data))
      .catch(() => setBrand(
        USE_DUMMY_FALLBACK ? dummyBrands.find(b => String(b.id) === String(brandId)) || null : null
      ));
  }, [brandId]);

  // 카테고리/브랜드 변경 시 상품 초기화 후 재로드
  useEffect(() => {
    setProducts([]);
    setPage(0);
    setHasMore(true);
    setLoading(true);
    loadingRef.current = true;
    usingDummyRef.current = false;

    ListProduct('', selectedCategory || null, 0, PAGE_SIZE, brandId)
      .then(res => {
        const data = res.data;
        setProducts((data.content || []).map(mapProduct));
        setHasMore(!data.last);
      })
      .catch(() => {
        if (!USE_DUMMY_FALLBACK) { setHasMore(false); return; }
        usingDummyRef.current = true;
        const data = getDummyProductPage(brandId, selectedCategory, 0);
        setProducts(data.content.map(mapProduct));
        setHasMore(!data.last);
      })
      .finally(() => { setLoading(false); loadingRef.current = false; });
  }, [brandId, selectedCategory]);

  useEffect(() => {
    if (!user) return;
    GetWishlistProductIds().then(setWishlistedIds).catch(() => {});
  }, [user]);

  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    loadingRef.current = true;

    if (usingDummyRef.current) {
      const data = getDummyProductPage(brandId, selectedCategory, nextPage);
      setProducts(prev => [...prev, ...data.content.map(mapProduct)]);
      setHasMore(!data.last);
      loadingRef.current = false;
      return;
    }

    ListProduct('', selectedCategory || null, nextPage, PAGE_SIZE, brandId)
      .then(res => {
        const data = res.data;
        setProducts(prev => [...prev, ...(data.content || []).map(mapProduct)]);
        setHasMore(!data.last);
      })
      .catch(() => setHasMore(false))
      .finally(() => { loadingRef.current = false; });
  }, [page, hasMore, brandId, selectedCategory]);

  const sentinelRef = useCallback(node => {
    if (observerRef.current) observerRef.current.disconnect();
    if (!node) return;
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMore();
    }, { threshold: 0.1 });
    observerRef.current.observe(node);
  }, [loadMore]);

  return (
    <div className="app">
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      {/* 브랜드 히어로 */}
      {brand && (
        <div className="brand-content-wrap">
          {/* 배너 + 로고 */}
          <div className="brand-banner-wrap">
            <div className="brand-banner-bg">
              {brand.bannerImgPath
                ? <img src={brand.bannerImgPath} alt="banner" className="brand-banner-img" />
                : <div className="brand-banner-placeholder" />
              }
            </div>
            <div className="brand-banner-bottom">
              <div className="brand-logo-wrap">
                {brand.imgPath
                  ? <img src={brand.imgPath} alt={brand.brandNm} className="brand-logo-img" />
                  : <div className="brand-logo-placeholder"><span>{brand.brandNm?.[0]}</span></div>
                }
              </div>
            </div>
          </div>

          {/* 브랜드 정보 */}
          <div className="brand-info-section">
            <div className="brand-info-name-row">
              <h1 className="brand-info-name">{brand.brandNm}</h1>
              <span className="brand-verified-badge" title="인증된 브랜드">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="12" fill="#1d9bf0"/>
                  <path d="M5 12l4.5 4.5L19 7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            </div>
            {brand.brandDc && <p className="brand-info-desc">{brand.brandDc}</p>}
            <div className="brand-info-meta-row">
              {brand.brandLocation && (
                <span className="brand-info-meta">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  {brand.brandLocation}
                </span>
              )}
              {brand.brandNum && (
                <span className="brand-info-meta">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                  </svg>
                  {brand.brandNum}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 상품 목록 */}
      <div className="brand-products-section">
        {/* 카테고리 필터 */}
        <SubTabs tabs={CATEGORIES} active={selectedCategory} onChange={setSelectedCategory} />
        <div className="brand-products-gap" />

        {loading && products.length === 0 ? (
          <div className="brand-empty"><p>상품을 불러오는 중...</p></div>
        ) : products.length === 0 ? (
          <div className="brand-empty"><p>등록된 상품이 없습니다.</p></div>
        ) : (
          <>
            <div className="shop-grid">
              {products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWished={wishlistedIds.includes(product.id)}
                />
              ))}
            </div>
            {hasMore && <div ref={sentinelRef} style={{ height: '40px' }} />}
          </>
        )}
      </div>
    </div>
  );
}

export default BrandPage;
