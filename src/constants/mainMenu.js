// 메인 페이지 화면 구성용 데이터 (하위 탭, 카테고리 바로가기)
// TODO(백엔드): 탭/바로가기를 서버에서 관리하게 되면 API 응답으로 교체
import { productIllust } from '../mocks/mockIllust';

// 하위 탭: section이 있으면 메인의 해당 섹션으로 스크롤, to가 있으면 페이지 이동
export const MAIN_TABS = [
  { value: 'recommend', label: '추천', section: 'top' },
  { value: 'ranking', label: '랭킹', section: 'section-ranking' },
  { value: 'new', label: '신상품', section: 'section-new' },
  { value: 'brand', label: '브랜드', section: 'section-brand' },
];

// 글자 아이콘 (SVG data URI)
const textIcon = (text, bg, fg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">`
  + `<rect width="200" height="200" fill="${bg}"/>`
  + `<text x="100" y="108" fill="${fg}" font-family="Arial, sans-serif" font-size="56" font-weight="900" `
  + `font-style="italic" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`
)}`;

// 카테고리 바로가기: category는 카테고리 코드. 상품이 없는 카테고리는 메인에서 숨긴다
export const MAIN_SHORTCUTS = [
  { label: '상의', category: 'TOP', to: '/shop?category=TOP', image: productIllust('shirt', '#eef1f6', '#2b3a5c') },
  { label: '하의', category: 'BOTTOM', to: '/shop?category=BOTTOM', image: productIllust('slacks', '#f6efe9', '#8a5340') },
  { label: '아우터', category: 'OUTER', to: '/shop?category=OUTER', image: productIllust('coat', '#eaf3ee', '#c9b08a') },
  { label: '원피스', category: 'DRESS', to: '/shop?category=DRESS', image: productIllust('dress', '#fbeff3', '#c98f6c') },
  { label: '신발', category: 'SHOES', to: '/shop?category=SHOES', image: productIllust('shoes', '#f3eef6', '#3f4a5a') },
  { label: '가방', category: 'BAG', to: '/shop?category=BAG', image: productIllust('bag', '#f5f2e6', '#7a8f6b') },
  { label: '신상품', section: 'section-new', image: textIcon('NEW', '#222222', '#ffffff') },
];
