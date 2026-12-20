import { CharacterSeal } from './CharacterSeal';
import { GlassTsuba } from './GlassTsuba';

type ItemsStatusProps = {
  /** empty：沒有商品（顯示剪影占位框）；error：載入失敗（不顯示占位框，避免被當成「沒有商品」） */
  variant: 'empty' | 'error';
  message: string;
  hint: string;
  actionLabel: string;
  onAction: () => void;
};

/**
 * 列表頁的空狀態與錯誤狀態，兩個主題各有樣式。
 * 首頁還沒改版、只有經典日式，用的是共用的 EmptyState／ErrorState；合併的話首頁會跟著變，首頁改版前不要合併
 */
export function ItemsStatus({ variant, message, hint, actionLabel, onAction }: ItemsStatusProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className='flex flex-col items-center gap-4.5 px-5 pt-12 pb-18 text-center glass:pt-10 glass:pb-16'
    >
      {/* 玻璃主題把內容放進一塊玻璃面板；經典日式用 contents，版面和沒有這一層時一樣 */}
      <div className='contents glass:flex glass:w-full glass:max-w-85 glass:flex-col glass:items-center glass:gap-3.5 glass:rounded-[28px] glass:border glass:border-white/80 glass:bg-white/50 glass:px-5.5 glass:pt-6.5 glass:pb-7 glass:shadow-glass-field glass:backdrop-blur-lg'>
        {variant === 'empty' && (
          /* 剪影素材還沒到，先放占位框。經典日式的虛線色是 ink-3 混白色的實色：半透明會透出米色底而變暗 */
          <div className='flex h-30 w-42 flex-col items-center justify-center gap-1.5 border border-dashed border-[color-mix(in_srgb,var(--color-ink-3)_70%,white)] bg-[repeating-linear-gradient(135deg,transparent_0_10px,color-mix(in_srgb,var(--color-line)_35%,transparent)_10px_11px)] font-sans text-[11px] tracking-[.08em] text-ink-3 glass:h-32 glass:w-46 glass:rounded-[18px] glass:border-[color-mix(in_srgb,var(--color-ink-3)_50%,transparent)] glass:bg-white/75 glass:bg-none glass:tracking-wide'>
            <span className='mb-0.5 hidden gap-2 glass:flex' aria-hidden='true'>
              <GlassTsuba
                character='giyu'
                className='size-11 drop-shadow-[0_8px_10px_rgb(41_45_56/0.3)]'
              />
              <GlassTsuba
                character='shinobu'
                className='size-11 drop-shadow-[0_8px_10px_rgb(94_69_144/0.3)]'
              />
            </span>
            <span className='relative block h-7 w-30 glass:hidden' aria-hidden='true'>
              <svg
                viewBox='0 0 120 28'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                className='absolute inset-0 size-full text-giyu-ink'
              >
                <path d='M4 18Q14 10 24 18T44 18T64 18' strokeWidth={1.1} opacity={0.7} />
                <path d='M4 24Q14 16 24 24T44 24' strokeWidth={1} opacity={0.4} />
              </svg>
              <CharacterSeal
                character='shinobu'
                className='absolute top-0.5 left-20 size-6 text-shinobu-ink opacity-80'
              />
            </span>
            <span>剪影素材待提供</span>
            <span>（義勇與忍）</span>
          </div>
        )}
        <p className='font-mincho text-[14px] tracking-[.15em] text-balance glass:font-sans glass:tracking-wider wrap-anywhere text-ink-2'>
          {message}
        </p>
        <p className='font-sans text-[12px] tracking-[.1em] text-ink-3'>{hint}</p>
        <button
          type='button'
          onClick={onAction}
          className='h-10 cursor-pointer border border-line bg-white px-4.5 font-mincho text-[13px] tracking-[.2em] text-ink-1 transition-colors hover:border-mark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1 glass:h-10.5 glass:rounded-full glass:border-0 glass:bg-linear-135 glass:from-[#3b3670] glass:to-[#5a49b0] glass:px-5.5 glass:font-sans glass:font-semibold glass:tracking-wider glass:text-white glass:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_8px_18px_-10px_#5a49b0]'
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
