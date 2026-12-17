import './StatusBadge.css';

// 상태 배지 색상 프리셋
export const BADGE_TONE = {
  success: '#16a34a', // 활성, 진행중
  neutral: '#9ca3af', // 비활성, 만료
  info: '#2563eb',    // 예정
  danger: '#e74c3c',  // 취소
};

// 공통 상태 배지
// - tone: BADGE_TONE 키 (success | neutral | info | danger)
// - color: tone 대신 직접 색 지정 (권한, 주문 상태처럼 값마다 색이 정해진 경우)
// - icon: 라벨 앞에 붙일 아이콘
// - size: sm(기본, 테이블 셀) | md(조금 큰 배지)
const StatusBadge = ({ tone = 'neutral', color, icon, size = 'sm', children }) => (
  <span
    className={`status-badge status-badge--${size}`}
    style={{ '--badge-color': color || BADGE_TONE[tone] || BADGE_TONE.neutral }}
  >
    {icon}
    {children}
  </span>
);

export default StatusBadge;
