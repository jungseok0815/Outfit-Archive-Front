// 메인 상단 배너
// TODO(백엔드): 배너에 bgColor(예: '#e8eef7') 필드를 추가하면 슬라이드 배경색으로 사용됩니다.
//               없으면 HERO_BG_COLORS를 순서대로 사용합니다.

// 슬라이드 배경색 (bgColor가 없을 때 순서대로 사용)
export const HERO_BG_COLORS = ['#eef1f6', '#f6efe9', '#eaf3ee', '#f3eef6', '#f5f2e6'];

// 관리자에서 활성 배너를 등록하지 않았을 때 보여줄 기본 배너
// buttonUrl이 있으면 배너 전체를 클릭해 이동 (버튼은 표시하지 않음)
export const DEFAULT_HERO_SLIDES = [
  {
    id: 'default-1',
    title: 'OUTFIT ARCHIVE',
    highlight: 'STYLE',
    description: '오늘의 코디를 기록하고, 다른 사람의 스타일을 발견하세요.',
    buttonUrl: '/style',
    imgPath: '/images/banner/banner-style.svg',
    bgColor: '#eef1f6',
  },
  {
    id: 'default-2',
    title: 'NEW ARRIVALS',
    highlight: 'SHOP',
    description: '이번 시즌 새로 들어온 상품을 만나보세요.',
    buttonUrl: '/shop',
    imgPath: '/images/banner/banner-shop.svg',
    bgColor: '#f6efe9',
  },
];
