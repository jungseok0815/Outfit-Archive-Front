import { Tag, Hexagon, ShoppingBag, BarChart2, MessageSquareText, CreditCard, Ticket, LayoutGrid, Users, Store } from 'lucide-react';
import { ADMIN_ROLE } from '../../constants/adminRole';
import Brand from './brand/Brand';
import MyBrand from './brand/MyBrand';
import Product from './product/Product';
import Order from './order/Order';
import Sales from './sale/Sales';
import Review from './review/Review';
import Banner from './banner/Banner';
import Coupon from './coupon/Coupon';
import Category from './category/Category';
import Admin from './admin/Admin';

const { SUPER_ADMIN, ADMIN, PARTNER } = ADMIN_ROLE;

// 관리자 사이드바 메뉴 설정 (배열 순서 = 사이드바 표시 순서)
// - id: 메뉴 식별자 (영문, 바꾸지 않음)
// - label: 사이드바와 헤더에 표시되는 이름
// - roles: 이 메뉴를 볼 수 있는 권한
// - icon: lucide-react 아이콘 컴포넌트
// - component: 메뉴를 눌렀을 때 보여줄 화면. user, registerTrigger를 props로 받음
// - registerLabel: 있으면 헤더 오른쪽에 "등록" 버튼 표시 (누르면 registerTrigger가 1 증가)
// ※ 메뉴를 숨기는 것은 화면에서만 막는 것입니다. API 권한은 백엔드 SecurityConfig에서 따로 관리합니다.
export const ADMIN_MENUS = [
  { id: 'brand',    label: '브랜드 관리',   roles: [SUPER_ADMIN, ADMIN],          icon: Tag,               component: Brand,    registerLabel: '브랜드 등록' },
  { id: 'product',  label: '상품 관리',     roles: [PARTNER],                     icon: Hexagon,           component: Product,  registerLabel: '상품 등록' },
  { id: 'order',    label: '주문 관리',     roles: [SUPER_ADMIN, ADMIN, PARTNER], icon: ShoppingBag,       component: Order },
  { id: 'sales',    label: '매출 관리',     roles: [SUPER_ADMIN, ADMIN, PARTNER], icon: BarChart2,         component: Sales },
  { id: 'review',   label: '리뷰 관리',     roles: [SUPER_ADMIN, ADMIN, PARTNER], icon: MessageSquareText, component: Review },
  { id: 'banner',   label: '배너 관리',     roles: [SUPER_ADMIN, ADMIN],          icon: CreditCard,        component: Banner,   registerLabel: '배너 등록' },
  { id: 'coupon',   label: '쿠폰 관리',     roles: [SUPER_ADMIN, ADMIN],          icon: Ticket,            component: Coupon,   registerLabel: '쿠폰 등록' },
  { id: 'category', label: '카테고리 관리', roles: [SUPER_ADMIN, PARTNER],        icon: LayoutGrid,        component: Category },
  { id: 'myBrand',  label: '내 브랜드 정보', roles: [PARTNER],                    icon: Store,             component: MyBrand },
  { id: 'admin',    label: '관리자 관리',   roles: [SUPER_ADMIN],                 icon: Users,             component: Admin },
];

// 권한에 맞는 메뉴만 반환
export const getMenusByRole = (role) => ADMIN_MENUS.filter((menu) => menu.roles.includes(role));
