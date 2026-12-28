import { Link, NavLink, useNavigate } from "react-router-dom";
import "../../../styles/user/Navbar.css";
import { useAuth } from "../../../store/context/UserContext";

function Navbar({ onLoginClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // 비로그인 상태에서 관심을 누르면 로그인 모달
  const requireLogin = (action) => () => {
    if (!user) { onLoginClick?.(); return; }
    action();
  };

  return (
    <header className="navbar">
      {/* 상단 유틸 메뉴 */}
      <ul className="navbar-util">
        <li><Link to="/mypage">마이페이지</Link></li>
        <li><span onClick={requireLogin(() => navigate("/mypage?tab=wishlist"))}>관심</span></li>
        <li>
          {!user && <span onClick={onLoginClick}>로그인</span>}
          {user && <span onClick={logout}>로그아웃</span>}
        </li>
      </ul>

      {/* 메인 메뉴 */}
      <div className="navbar-main">
        <Link to="/" className="logo">OUTFIT ARCHIVE</Link>
        <div className="navbar-right">
          <nav className="nav-links">
            <NavLink to="/" end>HOME</NavLink>
            <NavLink to="/style">STYLE</NavLink>
            <NavLink to="/shop">SHOP</NavLink>
          </nav>
          <Link to="/search" className="navbar-icon-btn" aria-label="검색">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7.5" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
