import React from "react";
import "./SubTabs.css";

// 헤더 아래 하위 탭 (선택된 탭은 굵게 + 밑줄, 아래 구분선은 화면 전체 폭)
// tabs: [{ value, label }]
function SubTabs({ tabs, active, onChange }) {
  return (
    <div className="sub-tabs-wrap">
      <nav className="sub-tabs">
        {tabs.map(tab => (
          <button
            key={tab.value}
            className={`sub-tab ${active === tab.value ? 'active' : ''}`}
            onClick={() => onChange?.(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default SubTabs;
