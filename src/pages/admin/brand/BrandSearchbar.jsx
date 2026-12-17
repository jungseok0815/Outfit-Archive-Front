import React from "react";
import AdminSearch from "../../../components/admin/AdminSearch/AdminSearch";

const BrandManagementSearchbar = ({ keyword, setKeyword }) => {
    return (
        <div className="admin-toolbar">
            <AdminSearch
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="브랜드명 검색"
            />
        </div>
    );
};

export default BrandManagementSearchbar;
