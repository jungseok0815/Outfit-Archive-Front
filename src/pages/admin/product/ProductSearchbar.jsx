import React from "react";
import AdminSearch from "../../../components/admin/AdminSearch/AdminSearch";

const ProductManagerSearchbar = ({ searchTerm, onChange }) => {
  return (
    <div className="admin-toolbar">
      <AdminSearch
        value={searchTerm}
        onChange={onChange}
        placeholder="상품명 검색"
      />
    </div>
  );
};

export default ProductManagerSearchbar;
