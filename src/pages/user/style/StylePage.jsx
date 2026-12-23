import React, { useState, useEffect, useRef, useCallback } from "react";
import Navbar from '../../../components/user/header/Header';
import AuthModal from '../auth/AuthPage';
import StyleCard from '../../../components/user/card/StyleCard';
import SubTabs from '../../../components/user/tabs/SubTabs';
import PostDetailPanel from '../mypage/PostDetailPanel';
import { ListPost, ToggleLike } from '../../../api/user/post';
import { useAuth } from '../../../store/context/UserContext';
import { STYLE_TABS, DEFAULT_STYLE_TAB, STYLE_SHORTCUTS, STYLE_SORTS } from '../../../constants/styleMenu';
import { posts as dummyPosts } from '../../../mocks/mockData';
import "../../../App.css";
import "./StylePage.css";

const PAGE_SIZE = 12;

// 백엔드 응답이 비었거나 실패하면 더미 게시글(코디 일러스트)을 표시
// 실제 데이터만 보여주려면 false로 변경
const USE_DUMMY_FALLBACK = true;

// 더미 게시글을 검색어로 거르고 페이지 단위로 자름 (Page 응답 형태로 반환)
const getDummyPage = (keyword, page) => {
  const kw = (keyword || '').trim().toLowerCase();
  const list = kw
    ? dummyPosts.filter(p => [p.title, p.content, p.userNm].some(v => (v || '').toLowerCase().includes(kw)))
    : dummyPosts;
  const content = list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  return { content, last: (page + 1) * PAGE_SIZE >= list.length };
};

function StylePage() {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  // TODO(백엔드): activeTab(카테고리), sort를 ListPost 파라미터로 넘기도록 API 추가 필요
  const [activeTab, setActiveTab] = useState(DEFAULT_STYLE_TAB);
  const [sort, setSort] = useState('popular');

  const debounceRef = useRef(null);
  const observerRef = useRef(null);
  const loadingRef = useRef(false);
  const usingDummyRef = useRef(false);

  const mapPost = (p) => ({
    id: p.id,
    userId: p.userId,
    user: p.userNm,
    avatar: p.profileImgNm || null,
    image: p.images?.length > 0 ? p.images[0].imgPath : '',
    images: p.images?.length > 0 ? p.images.map(img => img.imgPath) : [],
    title: p.title,
    content: p.content || '',
    likes: p.likeCount,
    liked: p.liked || false,
    comments: p.commentCount,
    products: p.products || [],
    createdAt: p.createdAt,
  });

  // 첫 페이지 로드 (검색어 변경 시 리셋)
  useEffect(() => {
    setPosts([]);
    setPage(0);
    setHasMore(true);
    setLoading(true);
    loadingRef.current = true;

    const showDummy = () => {
      if (!USE_DUMMY_FALLBACK) return;
      usingDummyRef.current = true;
      const data = getDummyPage(searchTerm, 0);
      setPosts(data.content.map(mapPost));
      setHasMore(!data.last);
    };

    usingDummyRef.current = false;
    ListPost(searchTerm, 0, PAGE_SIZE)
      .then(res => {
        const data = res.data || {};
        // 검색어 없이 비어 있으면(백엔드에 게시글 없음) 더미로 대체
        // 검색 결과가 없는 경우는 실제 결과(없음)를 그대로 보여줌
        if ((data.content || []).length === 0 && !searchTerm && USE_DUMMY_FALLBACK) { showDummy(); return; }
        setPosts((data.content || []).map(mapPost));
        setHasMore(!data.last);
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
      setPosts(prev => [...prev, ...data.content.map(mapPost)]);
      setHasMore(!data.last);
      loadingRef.current = false;
      return;
    }

    ListPost(searchTerm, nextPage, PAGE_SIZE)
      .then(res => {
        const data = res.data;
        setPosts(prev => [...prev, ...(data.content || []).map(mapPost)]);
        setHasMore(!data.last);
      })
      .catch(() => {})
      .finally(() => {
        loadingRef.current = false;
      });
  }, [page, hasMore, searchTerm]);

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
      setSearchTerm(value);
    }, 400);
  };

  const handleClearSearch = () => {
    setInputValue("");
    setSearchTerm("");
  };

  // 원형 바로가기: 키워드 검색 (같은 걸 다시 누르면 해제)
  const handleShortcutClick = (keyword) => {
    clearTimeout(debounceRef.current);
    const next = searchTerm === keyword ? "" : keyword;
    setInputValue(next);
    setSearchTerm(next);
  };

  // 임시: 불러온 게시글만 화면에서 정렬. 백엔드 정렬 파라미터가 생기면 서버 정렬로 교체
  const sortedPosts = [...posts].sort((a, b) =>
    sort === 'popular'
      ? (b.likes || 0) - (a.likes || 0)
      : new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  // 좋아요 토글
  const handleLike = (postId) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    ToggleLike(postId)
      .then(res => {
        setPosts(prev => prev.map(p =>
          p.id === postId
            ? { ...p, liked: res.data.liked, likes: res.data.likeCount }
            : p
        ));
        if (selectedPost?.id === postId) {
          setSelectedPost(prev => ({
            ...prev,
            liked: res.data.liked,
            likes: res.data.likeCount,
          }));
        }
      })
      .catch(() => {});
  };

  return (
    <div className="app">
      <Navbar onLoginClick={() => setShowAuthModal(true)} />
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {selectedPost && (
        <PostDetailPanel
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}

      {/* 페이지 제목 + 하위 탭 */}
      <div className="style-header">
        <h1 className="style-page-title">STYLE</h1>
      </div>
      <SubTabs tabs={STYLE_TABS} active={activeTab} onChange={setActiveTab} />

      {/* 원형 바로가기 */}
      <div className="style-shortcuts">
        {STYLE_SHORTCUTS.map(sc => (
          <button
            key={sc.keyword}
            className={`style-shortcut ${searchTerm === sc.keyword ? 'active' : ''}`}
            onClick={() => handleShortcutClick(sc.keyword)}
          >
            <span className="style-shortcut-thumb" style={{ backgroundColor: sc.bg }}>
              {sc.image ? <img src={sc.image} alt={sc.label} /> : sc.label.charAt(0)}
            </span>
            <span className="style-shortcut-label">{sc.label}</span>
          </button>
        ))}
      </div>

      {/* 검색 + 정렬 */}
      <div className="style-toolbar">
        <div className="style-search-bar">
          <svg className="style-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="style-search-input"
            placeholder="제목, 내용, 작성자로 검색"
            value={inputValue}
            onChange={handleInputChange}
          />
          {inputValue && (
            <button className="style-search-clear" onClick={handleClearSearch}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
        <div className="style-sort">
          {STYLE_SORTS.map(opt => (
            <button
              key={opt.value}
              className={`style-sort-btn ${sort === opt.value ? 'active' : ''}`}
              onClick={() => setSort(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 스타일 카드 그리드 */}
      {loading && posts.length === 0 ? (
        <div className="style-empty"><p>스타일을 불러오는 중...</p></div>
      ) : (
        <>
          <div className="style-grid">
            {sortedPosts.map((card) => (
              <StyleCard
                portrait
                key={card.id}
                card={card}
                onClick={() => setSelectedPost(card)}
                onLike={() => handleLike(card.id)}
              />
            ))}
          </div>

          {/* 무한스크롤 감지 영역 */}
          {hasMore && posts.length > 0 && (
            <div ref={sentinelRef} style={{ height: '40px' }} />
          )}
        </>
      )}

      {!loading && posts.length === 0 && (
        <div className="style-empty">
          <p>{searchTerm ? `"${searchTerm}" 검색 결과가 없습니다.` : '스타일이 없습니다.'}</p>
        </div>
      )}
    </div>
  );
}

export default StylePage;
