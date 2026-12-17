// 관리자 권한 상수 (백엔드 AdminRole enum과 값이 같아야 함)
export const ADMIN_ROLE = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PARTNER: 'PARTNER',
};

// 권한별 화면 표시 이름
export const ROLE_LABELS = {
  [ADMIN_ROLE.SUPER_ADMIN]: '최고 관리자',
  [ADMIN_ROLE.ADMIN]: '관리자',
  [ADMIN_ROLE.PARTNER]: '협력 업체',
};

// 권한별 배지 색상
export const ROLE_COLORS = {
  [ADMIN_ROLE.SUPER_ADMIN]: '#6c5ce7',
  [ADMIN_ROLE.ADMIN]: '#3498db',
  [ADMIN_ROLE.PARTNER]: '#27ae60',
};

// 관리자 계정 생성 시 선택할 수 있는 권한 (최고 관리자는 생성 대상에서 제외)
export const CREATABLE_ROLES = [ADMIN_ROLE.ADMIN, ADMIN_ROLE.PARTNER];

// 권한 선택 <select>용 옵션
export const ROLE_OPTIONS = CREATABLE_ROLES.map((value) => ({ value, label: ROLE_LABELS[value] }));
