import { useTheme } from '@/hooks/useTheme';
import ClassicHero from './ClassicHero';
import GlassHero from './GlassHero';

/**
 * 首頁 Hero：classic 主題用 B（Organic Collage），glass 主題用 D（Kinetic Typography）。
 * 兩者構圖完全不同，所以是兩個獨立元件；用 React 依主題只渲染其中一個，
 * 不用 CSS 同時渲染兩個再隱藏，才不會兩邊的持續動畫和圖片都在載入、執行。
 */
export default function HomeHero() {
  const { theme } = useTheme();
  return theme === 'glass' ? <GlassHero /> : <ClassicHero />;
}
