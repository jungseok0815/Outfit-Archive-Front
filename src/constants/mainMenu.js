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

// 카테고리 코드별 바로가기 그림. 여기 없는 카테고리는 이름의 첫 글자로 표시한다
const CATEGORY_IMAGES = {
  TOP: productIllust('shirt', '#eef1f6', '#2b3a5c'),
  BOTTOM: productIllust('slacks', '#f6efe9', '#8a5340'),
  OUTER: productIllust('coat', '#eaf3ee', '#c9b08a'),
  DRESS: productIllust('dress', '#fbeff3', '#c98f6c'),
  SHOES: productIllust('shoes', '#f3eef6', '#3f4a5a'),
  BAG: productIllust('bag', '#f5f2e6', '#7a8f6b'),
  ACC: productIllust('cap', '#eef4f6', '#9a614c'),
};

// 메인 바로가기: 상품이 있는 카테고리(ListShopCategory 응답) + 신상품
export const buildMainShortcuts = (categories) => [
  ...categories.map(({ name, korName }) => ({
    label: korName,
    to: `/shop?category=${encodeURIComponent(name)}`,
    image: CATEGORY_IMAGES[name] || textIcon(korName.charAt(0), '#f1f1f1', '#555555'),
  })),
  { label: '신상품', section: 'section-new', image: textIcon('NEW', '#222222', '#ffffff') },
];
