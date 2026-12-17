import { useState } from "react";
import { LogOut, ChevronRight, Zap, Plus } from "lucide-react";
import { useAuth } from "../../store/context/UserContext";
import "../../styles/admin/AdminMainPage.css";
import "../../styles/admin/adminCommon.css";
import { ADMIN_ROLE, ROLE_LABELS } from "../../constants/adminRole";
import { getMenusByRole } from "./adminMenu";

function Admin() {
  const { adminUser, adminLogout } = useAuth();
  const adminRole = adminUser?.adminRole;

  // 권한에 맞는 메뉴만 표시 (메뉴 설정은 adminMenu.js)
  const menus = getMenusByRole(adminRole);

  const [activeId, setActiveId] = useState(menus[0]?.id || "");
  const [registerTrigger, setRegisterTrigger] = useState(0);
  const [autoCollectTrigger, setAutoCollectTrigger] = useState(0);

  const activeMenu = menus.find((menu) => menu.id === activeId);
  const ActiveComponent = activeMenu?.component;

  const handleRegisterClick = () => setRegisterTrigger((prev) => prev + 1);

  const handleLogout = async () => {
    await adminLogout();
    window.location.href = "/admin";
  };

  return (
    <div className="admin-layout">
      {/* 사이드바 */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <span className="admin-logo-icon">OA</span>
          <span className="admin-logo-text">Outfit Archive</span>
        </div>

        <nav className="admin-sidebar-nav">
          <p className="admin-nav-label">메뉴</p>
          {menus.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`admin-nav-item ${activeId === id ? "active" : ""}`}
              onClick={() => setActiveId(id)}
            >
              <Icon size={20} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              {adminUser?.memberNm?.charAt(0) || "A"}
            </div>
            <div className="admin-user-detail">
              <span className="admin-user-name">{adminUser?.memberNm || "관리자"}</span>
              <span className="admin-user-role">
                {ROLE_LABELS[adminRole] || "Administrator"}
                {adminRole === ADMIN_ROLE.PARTNER && adminUser?.brandNm && (
                  <span className="admin-user-brand"> · {adminUser.brandNm}</span>
                )}
              </span>
            </div>
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={18} strokeWidth={1.8} />
            로그아웃
          </button>
        </div>
      </aside>

      {/* 메인 영역 */}
      <div className="admin-main">
        {/* 상단 헤더 */}
        <header className="admin-header">
          <div className="admin-header-left">
            <h1 className="admin-header-title">{activeMenu?.label}</h1>
            <div className="admin-header-breadcrumb">
              <span>관리자</span>
              <ChevronRight size={14} strokeWidth={2} />
              <span className="admin-breadcrumb-current">{activeMenu?.label}</span>
            </div>
          </div>
          <div className="admin-header-actions">
            {activeMenu?.autoCollect && (
              <button className="admin-btn admin-btn--secondary" onClick={() => setAutoCollectTrigger((prev) => prev + 1)}>
                <Zap size={15} strokeWidth={2.2} />
                자동 상품
              </button>
            )}
            {activeMenu?.registerLabel && (
              <button className="admin-btn admin-btn--primary" onClick={handleRegisterClick}>
                <Plus size={16} strokeWidth={2.5} />
                {activeMenu.registerLabel}
              </button>
            )}
          </div>
        </header>

        {/* 콘텐츠 */}
        <div className="admin-content">
          {ActiveComponent ? (
            <ActiveComponent
              user={adminUser}
              registerTrigger={registerTrigger}
              autoCollectTrigger={autoCollectTrigger}
            />
          ) : (
            <div>잘못된 요청입니다.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Admin;
