import { useTheme } from '@/hooks/useTheme';
import ClassicHero from './ClassicHero';
import GlassHero from './GlassHero';

/**
 * 首頁 Hero：classic 主題用 ClassicHero（有機形狀的拼貼），glass 主題用 GlassHero（大型動態字）。
 * 兩者構圖完全不同，所以是兩個獨立元件，依主題只掛載其中一個；
 * 兩個同時掛載時，雙方的持續動畫與圖片都會執行與載入。
 */
export default function HomeHero() {
  const { theme } = useTheme();
  return theme === 'glass' ? <GlassHero /> : <ClassicHero />;
}
