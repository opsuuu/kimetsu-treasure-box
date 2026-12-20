import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, Heart, ArrowLeft, ArrowRight } from 'lucide-react';
import { ROUTES } from '@/routers/paths';
import SearchModal from './SearchModal';
import { GlassLogo } from './GlassLogo';

interface SiteHeaderProps {
  back?: { label: string };
}

const ICON_BUTTON =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-line/45 hover:text-ink-1 glass:hover:bg-white/75 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink-1 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink-2';

/*
 * Header 高度：手機 60px（h-15）、md 以上 72px（h-18），另加瀏海的 safe area。
 * 列表頁篩選區、搜尋狀態列的 sticky top 依這個高度寫死，改高度時要一起改。
 */
export default function SiteHeader({ back }: SiteHeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <header className='sticky top-0 z-50 border-b border-line/70 bg-surface/94 pt-[env(safe-area-inset-top)] backdrop-blur-sm glass:border-white/80 glass:bg-white/50 glass:backdrop-blur-xl glass:backdrop-saturate-200 glass:shadow-glass-bar'>
        <div className='mx-auto flex h-15 max-w-300 items-center justify-between pr-2 pl-5 md:grid md:h-18 md:grid-cols-[1fr_auto_1fr] md:pr-8 md:pl-12'>
          {/* 左欄（桌機）：返回 */}
          <div className='hidden md:block'>
            {back && (
              <button
                type='button'
                onClick={() => navigate(-1)}
                className='inline-flex min-h-11 cursor-pointer items-center gap-2 font-sans text-[12px] tracking-[.2em] text-ink-2 transition-colors glass:tracking-widest hover:text-ink-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1'
              >
                <ArrowLeft size={14} strokeWidth={1.4} />
                {back.label}
              </button>
            )}
          </div>

          {/* 品牌：手機靠左、桌機置中 */}
          <Link
            to={ROUTES.HOME}
            className='flex items-center gap-3 font-mincho text-[15px] tracking-[.3em] whitespace-nowrap glass:font-medium text-ink-1 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-1'
          >
            <img src='/logo.png' alt='' className='h-8 w-auto glass:hidden' />
            <GlassLogo className='hidden size-9 glass:block md:size-10' />
            <span>
              義忍<span className='mx-[.1em] tracking-normal text-mark'>×</span>圖鑑
            </span>
          </Link>

          {/* 功能按鈕 */}
          <div className='flex items-center gap-0.5 md:justify-self-end'>
            <button
              type='button'
              aria-label='搜尋'
              onClick={() => setIsSearchOpen(true)}
              className={ICON_BUTTON}
            >
              <Search size={20} strokeWidth={1.4} />
            </button>
            <button type='button' aria-label='收藏（規劃中）' disabled className={ICON_BUTTON}>
              <Heart size={20} strokeWidth={1.4} />
            </button>
            {/* 手機沒有左欄，返回放在最右 */}
            {back && (
              <button
                type='button'
                onClick={() => navigate(-1)}
                aria-label={back.label}
                className={`${ICON_BUTTON} md:hidden`}
              >
                <ArrowRight size={20} strokeWidth={1.4} />
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
