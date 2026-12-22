import { useLayoutEffect, useState, type ComponentType } from 'react';
import { useSearchParams } from 'react-router';
import { RotateCcw } from 'lucide-react';
import { Header } from '@/components';
import ClassicHero from '@/Home/components/hero/ClassicHero';
import GlassHero from '@/Home/components/hero/GlassHero';
import type { Theme } from '@/constants/theme';
import HeroArchive from './components/HeroArchive';
import HeroFluid from './components/HeroFluid';
import './components/heroExplore.css';

type Variant = {
  id: 'a' | 'b' | 'c' | 'd';
  name: string;
  theme: Theme;
  idea: string;
  Hero: ComponentType;
};

const VARIANTS: Variant[] = [
  {
    id: 'a',
    name: 'Living Archive',
    theme: 'classic',
    idea: '不對稱典藏跨頁：義勇衝出紙頁、忍的羽織向兩側展開，水紋線串起兩頁',
    Hero: HeroArchive,
  },
  {
    id: 'b',
    name: 'Organic Collage',
    theme: 'classic',
    idea: '斜切水形與蝶翼形的拼貼：兩條線穿過兩人，在交疊處交會',
    Hero: ClassicHero,
  },
  {
    id: 'c',
    name: 'Fluid Exhibition',
    theme: 'glass',
    idea: '不用人物圖：藍色水流與粉紫流線交纏，水滴落下、蝴蝶浮現',
    Hero: HeroFluid,
  },
  {
    id: 'd',
    name: 'Kinetic Typography',
    theme: 'glass',
    idea: 'GIYU／SHINOBU 大字由粒子聚合，人物只從字母裡透出',
    Hero: GlassHero,
  },
];

const isVariantId = (v: string | null): v is Variant['id'] => VARIANTS.some((x) => x.id === v);

/**
 * Hero 視覺探索頁（只在 dev 註冊路由）。用 ?v=a|b|c|d 切換方案，重新整理後停在同一個方案。
 * 每個方案綁定一個主題：直接改 <html data-theme> 預覽，不寫 localStorage，離開頁面時換回原本的主題。
 */
export default function DesignHero() {
  const [params, setParams] = useSearchParams();
  const v = params.get('v');
  const current = VARIANTS.find((x) => x.id === (isVariantId(v) ? v : 'a')) ?? VARIANTS[0];
  const [replay, setReplay] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.dataset.theme;
    root.dataset.theme = current.theme;
    return () => {
      if (before) root.dataset.theme = before;
    };
  }, [current.theme]);

  const { Hero } = current;

  return (
    <div className='min-h-svh bg-surface text-ink-1'>
      <Header />
      <Hero key={`${current.id}-${replay}`} />

      {/* 方案切換列（探索用，不屬於設計本身） */}
      <div className='fixed bottom-4 left-1/2 z-60 -translate-x-1/2 font-sans'>
        {collapsed ? (
          <button
            type='button'
            onClick={() => setCollapsed(false)}
            className='h-10 cursor-pointer rounded-full bg-[#1c1a22]/88 px-4 text-xs tracking-wider text-white shadow-lg backdrop-blur focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
          >
            方案 {current.id.toUpperCase()}・展開切換列
          </button>
        ) : (
          <div className='flex items-center gap-3 rounded-2xl bg-[#1c1a22]/88 py-2 pr-2 pl-4 text-white shadow-lg backdrop-blur'>
            <p className='max-w-72 text-[11px] leading-snug text-white/70'>
              <span className='block text-xs text-white'>
                {current.id.toUpperCase()}. {current.name}（
                {current.theme === 'classic' ? '經典日式' : '現代科技感'}）
              </span>
              {current.idea}
            </p>
            <div className='flex gap-1' role='group' aria-label='切換方案'>
              {VARIANTS.map((x) => (
                <button
                  key={x.id}
                  type='button'
                  aria-pressed={x.id === current.id}
                  onClick={() => setParams({ v: x.id })}
                  className='size-10 cursor-pointer rounded-xl text-sm font-semibold text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white aria-pressed:bg-white aria-pressed:text-[#1c1a22]'
                  title={x.name}
                >
                  {x.id.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type='button'
              onClick={() => setReplay((n) => n + 1)}
              className='inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/12 px-3 whitespace-nowrap text-xs tracking-wider transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-white'
            >
              <RotateCcw size={14} aria-hidden='true' />
              重播動畫
            </button>
            <button
              type='button'
              onClick={() => setCollapsed(true)}
              className='h-10 shrink-0 cursor-pointer rounded-xl px-2 text-xs whitespace-nowrap text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white'
            >
              收合
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
