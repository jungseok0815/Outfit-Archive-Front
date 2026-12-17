import { Search } from "lucide-react";
import "./AdminSearch.css";

/**
 * 관리자 화면 공통 검색창 (돋보기 아이콘 + 입력칸)
 *
 * 사용 예)
 *   <AdminSearch value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="상품명 검색" />
 *
 * @param {string}   value
 * @param {function} onChange     input onChange 그대로 전달
 * @param {string}   placeholder
 * @param {number|string} width   최대 너비 (기본 360px)
 */
const AdminSearch = ({ value, onChange, placeholder = "검색어를 입력하세요", width = 360 }) => {
  return (
    <div className="admin-search" style={{ maxWidth: width }}>
      <Search className="admin-search-icon" size={16} strokeWidth={2} />
      <input
        type="text"
        className="admin-search-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
};

export default AdminSearch;
