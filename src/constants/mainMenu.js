// 메인 페이지 화면 구성용 데이터 (하위 탭, 카테고리 바로가기)
// TODO(백엔드): 탭/바로가기를 서버에서 관리하게 되면 API 응답으로 교체
import { productIllust, postIllust } from '../mocks/mockIllust';

// 하위 탭: section이 있으면 메인의 해당 섹션으로 스크롤, to가 있으면 페이지 이동
export const MAIN_TABS = [
  { value: 'recommend', label: '추천', section: 'top' },
  { value: 'ranking', label: '랭킹', section: 'section-ranking' },
  { value: 'new', label: '신상품', section: 'section-new' },
  { value: 'style', label: '스타일', section: 'section-style' },
  { value: 'brand', label: '브랜드', section: 'section-brand' },
];

// 글자 아이콘 (SVG data URI)
const textIcon = (text, bg, fg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">`
  + `<rect width="200" height="200" fill="${bg}"/>`
  + `<text x="100" y="108" fill="${fg}" font-family="Arial, sans-serif" font-size="56" font-weight="900" `
  + `font-style="italic" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`
)}`;

// 카테고리 바로가기: category는 SHOP 페이지 카테고리 탭 이름과 같아야 함
export const MAIN_SHORTCUTS = [
  { label: '상의', to: '/shop?category=상의', image: productIllust('shirt', '#eef1f6', '#2b3a5c') },
  { label: '하의', to: '/shop?category=하의', image: productIllust('slacks', '#f6efe9', '#8a5340') },
  { label: '아우터', to: '/shop?category=아우터', image: productIllust('coat', '#eaf3ee', '#c9b08a') },
  { label: '원피스', to: '/shop?category=원피스', image: productIllust('dress', '#fbeff3', '#c98f6c') },
  { label: '신발', to: '/shop?category=신발', image: productIllust('shoes', '#f3eef6', '#3f4a5a') },
  { label: '가방', to: '/shop?category=가방', image: productIllust('bag', '#f5f2e6', '#7a8f6b') },
  { label: '스타일', to: '/style', image: postIllust(2, '#e8eef7') },
  { label: '신상품', section: 'section-new', image: textIcon('NEW', '#222222', '#ffffff') },
];
