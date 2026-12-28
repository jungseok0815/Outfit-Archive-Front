
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from '../../../components/user/header/Header';
import AuthModal from '../auth/AuthPage';
import StyleCard from '../../../components/user/card/StyleCard';
import ProductCard from '../../../components/user/card/ProductCard';
import PostDetailPanel from '../mypage/PostDetailPanel';
import SubTabs from '../../../components/user/tabs/SubTabs';
import { ListPost } from '../../../api/user/post';
import { ListProduct } from '../../../api/user/product';
import { GetWishlistProductIds } from '../../../api/user/wishlist';
import { ListBanner } from '../../../api/user/banner';
import { ListUserBrand } from '../../../api/user/brand';
import { useAuth } from '../../../store/context/UserContext';
import { usePageSnapshot } from '../../../utils/pageSnapshot';
import { DEFAULT_HERO_SLIDES, HERO_BG_COLORS } from '../../../constants/heroBanner';
import { MAIN_TABS, MAIN_SHORTCUTS } from '../../../constants/mainMenu';
import { posts as dummyPosts, products as dummyProducts, brands as dummyBrands } from '../../../mocks/mockData';
import "../../../App.css";
import "./UserMain.css";
import "../../../styles/user/Hero.css";

// 백엔드 응답이 비었거나 실패하면 메인 하단 섹션(인기/신상품/스타일/브랜드)에 더미 데이터를 표시
// 실제 데이터만 보여주려면 false로 변경
const USE_DUMMY_FALLBACK = true;

const mapFeedItem = (p) => ({
  id: p.id,
  userId: p.userId,
  user: p.userNm,
  avatar: p.profileImgNm || null,
  image: p.images?.length > 0 ? p.images[0].imgPath : '',
  images: p.images?.map(img => img.imgPath) || [],
  title: p.title,
  content: p.content || '',
  likes: p.likeCount,
  liked: p.liked || false,
  comments: p.commentCount,
  products: p.products || [],
});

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
  const [feedItems, setFeedItems] = useState(restored?.feedItems ?? []);
  const [popularProducts, setPopularProducts] = useState(restored?.popularProducts ?? []);
  const [newProducts, setNewProducts] = useState(restored?.newProducts ?? []);
  const [brandList, setBrandList] = useState(restored?.brandList ?? []);
  const [activeTab, setActiveTab] = useState('recommend');
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);

  const handleProductGridClick = () => save({ feedItems, popularProducts, newProducts, brandList });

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
    const showDummyPosts = () => USE_DUMMY_FALLBACK && setFeedItems(dummyPosts.slice(0, 12).map(mapFeedItem));
    const showDummyProducts = () => USE_DUMMY_FALLBACK && setPopularProducts(dummyProducts.slice(0, 12).map(mapProduct));
    const showDummyNew = () => USE_DUMMY_FALLBACK && setNewProducts([...dummyProducts].reverse().slice(0, 5).map(mapProduct));
    const showDummyBrands = () => USE_DUMMY_FALLBACK && setBrandList(dummyBrands.slice(0, 6));

    ListPost('', 0, 12)
      .then(res => {
        const posts = res.data?.content || [];
        if (posts.length > 0) setFeedItems(posts.map(mapFeedItem));
        else showDummyPosts();
      })
      .catch(showDummyPosts);

    ListProduct('', null, 0, 12)
      .then(res => {
        const items = res.data?.content || [];
        if (items.length > 0) setPopularProducts(items.map(mapProduct));
        else showDummyProducts();
      })
      .catch(showDummyProducts);

    // 신상품: 최신순 (TODO(백엔드): sortBy=latest 지원 확인 필요)
    ListProduct('', null, 0, 5, null, 'latest')
      .then(res => {
        const items = res.data?.content || [];
        if (items.length > 0) setNewProducts(items.map(mapProduct));
        else showDummyNew();
      })
      .catch(showDummyNew);

    ListUserBrand('', 0, 6)
      .then(res => {
        const items = res.data?.content || [];
        if (items.length > 0) setBrandList(items);
        else showDummyBrands();
      })
      .catch(showDummyBrands);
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

  const slideStyle = (slide, index) => {
    const style = { backgroundColor: slide.bgColor || HERO_BG_COLORS[index % HERO_BG_COLORS.length] };
    if (slide.imgPath) {
      style.backgroundImage = `url(${slide.imgPath})`;
      style.backgroundSize = 'cover';
      style.backgroundPosition = 'center';
    }
    return style;
  };

  const visibleFeed = feedItems.slice(0, 5);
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
      {selectedPost && (
        <PostDetailPanel post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}

      {/* 하위 탭 */}
      <div className="main-tabs">
        <SubTabs tabs={MAIN_TABS} active={activeTab} onChange={handleTabChange} />
      </div>

      {/* 상단 배너 - 버튼 없이 배너 클릭 시 buttonUrl로 이동 */}
      <div className="hero-container">
        <div className="hero-slider">
          {heroSlides.map((slide, index) => (
            <div
              key={slide.id ?? index}
              className={`hero-slide ${index === heroIndex ? 'active' : ''} ${slide.imgPath ? 'has-image' : ''} ${slide.buttonUrl ? 'clickable' : ''}`}
              style={slideStyle(slide, index)}
              onClick={() => slide.buttonUrl && navigate(slide.buttonUrl)}
            >
              {slide.imgPath && <div className="hero-slide-dim" />}
              <div className="hero-slide-content">
                <h1>{slide.title}{slide.highlight && <span>{slide.highlight}</span>}</h1>
                {slide.description && <p>{slide.description}</p>}
              </div>
            </div>
          ))}
        </div>
        {heroSlides.length > 1 && (
          <>
            <button className="slider-button prev" aria-label="이전 배너" onClick={() => setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}>
              <svg width="28" height="56" viewBox="0 0 28 56" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="24,4 4,28 24,52" /></svg>
            </button>
            <button className="slider-button next" aria-label="다음 배너" onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}>
              <svg width="28" height="56" viewBox="0 0 28 56" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="4,4 24,28 4,52" /></svg>
            </button>
            <button className="slider-counter" onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}>
              {heroIndex + 1} / {heroSlides.length}
              <svg width="8" height="10" viewBox="0 0 8 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><polyline points="2,1 6,5 2,9" /></svg>
            </button>
          </>
        )}
      </div>

      {/* 카테고리 바로가기 */}
      <div className="main-shortcuts">
        {MAIN_SHORTCUTS.map(sc => (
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

      {/* 스타일 피드 */}
      <section className="main-section" id="section-style">
        <SectionHeader title="스타일 피드" subtitle="다른 사람들의 코디를 구경해보세요" moreTo="/style" />
        <div className="main-grid">
          {visibleFeed.map(item => (
            <StyleCard key={item.id} card={item} portrait onClick={() => setSelectedPost(item)} />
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
