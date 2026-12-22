import { Header, TraditionalDivider } from '@/components';
import PageFooter from '@/components/PageFooter';
import HomeHero from './components/hero/HomeHero';
import CharacterSection from './sections/CharactersSection';
import CategorySection from './sections/CategorySection';

export default function Home() {
  return (
    // Hero 不能放進有 padding 或 font-mincho 的容器：手機版寬度算式假設 Hero 寬等於視窗寬，字型也以 html 的 font-sans 為準
    <div className='min-h-svh bg-surface text-ink-1'>
      <Header />
      <HomeHero />
      <div className='bg-washi text-ink font-mincho'>
        {/* 角色入口 */}
        <CharacterSection />
        <div className='px-8'>
          <TraditionalDivider />
        </div>
        {/* 類別入口 */}
        <CategorySection />
        <PageFooter />
      </div>
    </div>
  );
}
