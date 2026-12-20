import { ROUTES, ROUTE_PATTERNS } from './paths';
import type { RouteMeta } from './types';

export const routeMeta: Record<string, RouteMeta> = {
  [ROUTES.HOME]: {
    title: '首頁',
    icon: '',
    navLabel: 'Home',
    showInNav: true,
    component: () => import('@/Home'),
  },
  [ROUTES.ITEMS]: {
    title: '周邊圖鑑',
    icon: '',
    navLabel: 'Items',
    showInNav: true,
    component: () => import('@/Items'),
  },
  [ROUTE_PATTERNS.ITEM_DETAIL]: {
    title: '商品詳細',
    icon: '',
    navLabel: '',
    showInNav: false,
    component: () => import('@/ItemDetail'),
  },
  // 設計探索頁只在 dev 出現；正式 build 時 import.meta.env.DEV 是 false，這段連同動態 import 會被移除
  ...(import.meta.env.DEV
    ? {
        [ROUTE_PATTERNS.DESIGN_HERO]: {
          title: 'Hero 視覺探索',
          icon: '',
          navLabel: '',
          showInNav: false,
          component: () => import('@/DesignHero'),
        },
      }
    : {}),
  // [ROUTES.ITEMS]: {
  //   title: '週邊圖鑑',
  //   icon: '',
  //   navLabel: 'Items',
  //   showInNav: true,
  // },
  // [ROUTES.CHARACTERS]: {
  //   title: '角色',
  //   icon: '',
  //   navLabel: 'Characters',
  //   showInNav: true,
  // },
  // [ROUTES.FAVORITES]: {
  //   title: '收藏',
  //   icon: '',
  //   navLabel: 'Favorites',
  //   showInNav: true,
  // },
  // [ROUTES.ABOUT]: {
  //   title: '關於',
  //   icon: '',
  //   navLabel: 'About',
  //   showInNav: true,
  // },
} as const;
