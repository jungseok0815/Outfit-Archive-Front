// STYLE 페이지 화면 구성용 데이터
import { postIllust } from '../mocks/mockIllust';
// TODO(백엔드): 탭/바로가기를 서버에서 관리하게 되면 API 응답으로 교체

// 하위 탭 (value는 백엔드 카테고리 파라미터로 쓸 값)
export const STYLE_TABS = [
  { value: 'following', label: '팔로잉' },
  { value: 'discover', label: '발견' },
  { value: 'ranking', label: '랭킹' },
  { value: 'trend', label: '트렌드' },
  { value: 'outer', label: '아우터' },
  { value: 'top', label: '상의' },
  { value: 'bottom', label: '하의' },
  { value: 'shoes', label: '신발' },
  { value: 'acc', label: '액세서리' },
];

export const DEFAULT_STYLE_TAB = 'discover';

// 원형 바로가기 (클릭 시 keyword로 검색)
// image: 키워드에 맞는 코디 일러스트 (postIllust 코디 번호: 0 출근룩, 1 카페, 2 레이어드, 3 올블랙, 4 셔츠, 5 코트, 6 데님, 7 여행)
export const STYLE_SHORTCUTS = [
  { keyword: '출근룩', label: '출근룩', image: postIllust(0, '#dbeafe'), bg: '#dbeafe' },
  { keyword: '카페', label: '카페 코디', image: postIllust(1, '#fce7f3'), bg: '#fce7f3' },
  { keyword: '레이어드', label: '레이어드', image: postIllust(2, '#dcfce7'), bg: '#dcfce7' },
  { keyword: '올블랙', label: '올블랙', image: postIllust(3, '#e5e7eb'), bg: '#e5e7eb' },
  { keyword: '셔츠', label: '셔츠 코디', image: postIllust(4, '#fef3c7'), bg: '#fef3c7' },
  { keyword: '코트', label: '코트', image: postIllust(5, '#ede9fe'), bg: '#ede9fe' },
  { keyword: '데님', label: '데님', image: postIllust(6, '#e0f2fe'), bg: '#e0f2fe' },
  { keyword: '여행', label: '여행룩', image: postIllust(7, '#ffedd5'), bg: '#ffedd5' },
];

// 정렬
export const STYLE_SORTS = [
  { value: 'popular', label: '인기순' },
  { value: 'latest', label: '최신순' },
];
