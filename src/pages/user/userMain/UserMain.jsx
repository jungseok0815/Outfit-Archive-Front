
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from '../../../components/user/header/Header';
import AuthModal from '../auth/AuthPage';
import ProductCard from '../../../components/user/card/ProductCard';
import HeroBanner from '../../../components/common/HeroBanner/HeroBanner';
import SubTabs from '../../../components/user/tabs/SubTabs';
import { ListProduct, ListShopCategory } from '../../../api/user/product';
import { GetWishlistProductIds } from '../../../api/user/wishlist';
import { ListBanner } from '../../../api/user/banner';
import { ListUserBrand } from '../../../api/user/brand';
import { useAuth } from '../../../store/context/UserContext';
import { usePageSnapshot } from '../../../utils/pageSnapshot';
import { DEFAULT_HERO_SLIDES } from '../../../constants/heroBanner';
import { MAIN_TABS, MAIN_SHORTCUTS } from '../../../constants/mainMenu';
import "../../../App.css";
import "./UserMain.css";

const mapProduct = (p) => ({
  id: p.id,
  image: p.images?.length > 0 ? p.images[0].imgPath : '',
  brand: p.brandNm,
  name: p.productNm,
  enName: p.productEnNm,
  price: p.productPrice?.toLocaleString(),
  _raw: p,
});

function App() {
  const navigate = useNavigate();
  const { user } = useAuth();
  // 상품을 보고 뒤로 오면 보던 위치로 복원
  const { restored, save } = usePageSnapshot();
  // 활성 배너가 없으면 기본 배너를 보여줌
  const [heroSlides, setHeroSlides] = useState(DEFAULT_HERO_SLIDES);
  const [heroIndex, setHeroIndex] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [popularProducts, setPopularProducts] = useState(restored?.popularProducts ?? []);
  const [newProducts, setNewProducts] = useState(restored?.newProducts ?? []);
  const [brandList, setBrandList] = useState(restored?.brandList ?? []);
  const [shopCategories, setShopCategories] = useState(restored?.shopCategories ?? null); // 상품이 있는 카테고리 코드 (null = 아직 모름)
  const [activeTab, setActiveTab] = useState('recommend');
  const [wishlistedIds, setWishlistedIds] = useState([]);

  const handleProductGridClick = () => save({ popularProducts, newProducts, brandList, shopCategories });

  useEffect(() => {
    ListShopCategory()
      .then(res => setShopCategories((res.data || []).map(c => c.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    ListBanner()
      .then(res => {
        const active = (res.data || []).filter(b => b.active);
        if (active.length > 0) {
          setHeroSlides(active);
          setHeroIndex(0);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    GetWishlistProductIds().then(setWishlistedIds).catch(() => {});
  }, [user]);

  useEffect(() => {
    ListProduct('', null, 0, 12)
      .then(res => setPopularProducts((res.data?.content || []).map(mapProduct)))
      .catch(() => {});

    // 신상품: 최신순
    ListProduct('', null, 0, 5, null, 'latest')
      .then(res => setNewProducts((res.data?.content || []).map(mapProduct)))
      .catch(() => {});

    ListUserBrand('', 0, 6)
      .then(res => setBrandList(res.data?.content || []))
      .catch(() => {});
  }, []);

  // 하위 탭/바로가기: 메인 안의 섹션으로 스크롤 (고정 헤더 높이만큼 띄움)
  const scrollToSection = (sectionId) => {
    if (sectionId === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const el = document.getElementById(sectionId);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
  };

  const handleTabChange = (value) => {
    setActiveTab(value);
    const tab = MAIN_TABS.find(t => t.value === value);
    if (tab?.section) scrollToSection(tab.section);
  };

  const handleShortcutClick = (sc) => {
    if (sc.to) navigate(sc.to);
    else if (sc.section) scrollToSection(sc.section);
  };

  // 5초마다 다음 배너 (배너 개수가 바뀌면 타이머 재설정)
  useEffect(() => {
    if (heroSlides.length < 2) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const visibleProducts = popularProducts.slice(0, 10);

  // 섹션 제목 (왼쪽: 제목+부제, 오른쪽: 더보기)
  const SectionHeader = ({ title, subtitle, moreTo }) => (
    <div className="main-section-header">
      <div>
        <h2 className="main-section-title">{title}</h2>
        {subtitle && <p className="main-section-subtitle">{subtitle}</p>}
      </div>
      {moreTo && (
        <button className="main-section-more" onClick={() => navigate(moreTo)}>
          더보기
          <svg width="7" height="11" viewBox="0 0 7 11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><polyline points="1,1 5.5,5.5 1,10" /></svg>
        </button>
      )}
    </div>
  );

  return (
    <div className="app">
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      {/* 하위 탭 */}
      <div className="main-tabs">
        <SubTabs tabs={MAIN_TABS} active={activeTab} onChange={handleTabChange} />
      </div>

      {/* 상단 배너 - 버튼 없이 배너 클릭 시 buttonUrl로 이동 */}
      <HeroBanner
        slides={heroSlides}
        index={heroIndex}
        onIndexChange={setHeroIndex}
        onSlideClick={(slide) => navigate(slide.buttonUrl)}
      />

      {/* 카테고리 바로가기 */}
      <div className="main-shortcuts">
        {MAIN_SHORTCUTS.filter(sc => !sc.category || !shopCategories || shopCategories.includes(sc.category)).map(sc => (
          <button key={sc.label} className="main-shortcut" onClick={() => handleShortcutClick(sc)}>
            <span className="main-shortcut-thumb"><img src={sc.image} alt={sc.label} /></span>
            <span className="main-shortcut-label">{sc.label}</span>
          </button>
        ))}
      </div>

      {/* 인기 상품 */}
      <section className="main-section" id="section-ranking">
        <SectionHeader title="인기 상품" subtitle="지금 가장 많이 거래되는 상품" moreTo="/shop" />
        <div className="main-grid" onClickCapture={handleProductGridClick}>
          {visibleProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} rank={index + 1} isWished={wishlistedIds.includes(product.id)} />
          ))}
        </div>
      </section>

      {/* 신상품 */}
      <section className="main-section" id="section-new">
        <SectionHeader title="신상품" subtitle="새로 들어온 상품을 가장 먼저 만나보세요" moreTo="/shop?sort=latest" />
        <div className="main-grid" onClickCapture={handleProductGridClick}>
          {newProducts.map(product => (
            <ProductCard key={product.id} product={product} isWished={wishlistedIds.includes(product.id)} />
          ))}
        </div>
      </section>

      {/* 브랜드 */}
      <section className="main-section main-section-last" id="section-brand">
        <SectionHeader title="브랜드" subtitle="Outfit Archive 입점 브랜드" moreTo="/brand" />
        <div className="main-brand-grid">
          {brandList.map(brand => (
            <button key={brand.id} className="main-brand-card" onClick={() => navigate(`/brand/${brand.id}`)}>
              <span className="main-brand-logo">
                {brand.imgPath ? <img src={brand.imgPath} alt={brand.brandNm} /> : brand.brandNm?.charAt(0)}
              </span>
              <span className="main-brand-name">{brand.brandNm}</span>
              {brand.brandDc && <span className="main-brand-desc">{brand.brandDc}</span>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;
