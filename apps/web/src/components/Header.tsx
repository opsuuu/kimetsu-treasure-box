import { useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, Heart, ArrowLeft, ArrowRight, Palette } from 'lucide-react';
import { ROUTES } from '@/routers/paths';
import SearchModal from './SearchModal';
import { GlassLogo } from './GlassLogo';
import { useTheme } from '@/hooks/useTheme';
import { isThemeSwitchEnabled } from '@/lib/theme';
import { THEME_LABELS, type Theme } from '@/constants/theme';

interface SiteHeaderProps {
  back?: { label: string };
}

const ICON_BUTTON =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-line/45 hover:text-ink-1 glass:hover:bg-white/75 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink-1 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink-2';

/*
 * Header 高度：手機 60px（h-15）、md 以上 72px（h-18），另加瀏海的 safe area。
 * 列表頁篩選區、搜尋狀態列的 sticky top，以及下方主題切換提示的 top，都依這個高度寫死，改高度時要一起改。
 */
export default function SiteHeader({ back }: SiteHeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { theme, switchTheme } = useTheme();
  const [themeToast, setThemeToast] = useState<{ id: number; theme: Theme } | null>(null);
  const nextTheme: Theme = theme === 'glass' ? 'classic' : 'glass';

  const handleSwitchTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const target = nextTheme;
    // 提示等轉場結束才出現：轉場期間畫面是靜止的快照，提示的進場動畫會被蓋掉
    void switchTheme(target, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }).then(() => setThemeToast((prev) => ({ id: (prev?.id ?? 0) + 1, theme: target })));
  };

  return (
    <>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      {/*
       * 主題切換提示：放在 header 外面，因為 header 的 backdrop-filter 會讓裡面的 fixed 元素改以 header 定位。
       * role="status" 的容器要一直存在，只換裡面的文字，螢幕閱讀器才會讀出來。
       */}
      {isThemeSwitchEnabled && (
        <div
          role='status'
          className='pointer-events-none fixed inset-x-0 top-[calc(4.75rem+env(safe-area-inset-top))] z-50 flex justify-center md:top-[calc(5.5rem+env(safe-area-inset-top))]'
        >
          {themeToast && (
            <p
              key={themeToast.id}
              onAnimationEnd={() => setThemeToast(null)}
              className='animate-theme-toast rounded-full bg-ink-1 px-3.5 py-2 font-sans text-xs tracking-wider whitespace-nowrap text-surface motion-reduce:animate-theme-toast-fade glass:bg-white/80 glass:text-ink-1 glass:shadow-glass-pill glass:backdrop-blur-md glass:backdrop-saturate-150'
            >
              已切換成{THEME_LABELS[themeToast.theme]}
            </p>
          )}
        </div>
      )}
      <header className='sticky top-0 z-50 border-b border-line/70 bg-surface/94 pt-[env(safe-area-inset-top)] backdrop-blur-sm glass:border-white/80 glass:bg-white/50 glass:backdrop-blur-xl glass:backdrop-saturate-200 glass:shadow-glass-bar'>
        <div className='mx-auto flex h-15 max-w-300 items-center justify-between pr-2 pl-5 max-[360px]:pr-1 max-[360px]:pl-4 md:grid md:h-18 md:grid-cols-[1fr_auto_1fr] md:pr-8 md:pl-12'>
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
            className='flex items-center gap-3 font-mincho text-[15px] tracking-[.3em] whitespace-nowrap max-[360px]:gap-2 max-[360px]:tracking-[.14em] glass:font-medium text-ink-1 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-1'
          >
            <img src='/logo.png' alt='' className='h-8 w-auto glass:hidden' />
            <GlassLogo className='hidden size-9 glass:block md:size-10' />
            <span>
              義忍<span className='mx-[.1em] tracking-normal text-mark'>×</span>圖鑑
            </span>
          </Link>

          {/* 功能按鈕 */}
          <div className='flex items-center gap-0.5 md:justify-self-end'>
            {isThemeSwitchEnabled && (
              <button
                type='button'
                aria-label={`切換成${THEME_LABELS[nextTheme]}`}
                title='切換外觀'
                onClick={handleSwitchTheme}
                className={ICON_BUTTON}
              >
                <Palette size={20} strokeWidth={1.4} />
              </button>
            )}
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
