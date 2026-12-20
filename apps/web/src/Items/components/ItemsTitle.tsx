import { FULL_NAME, INK_CLASS, type CharacterFilter } from '../characters';
import { CharacterSeal } from './CharacterSeal';
import { GlassGlow } from './GlassGlow';
import { GlassMotif } from './GlassMotif';
import { TitleWash } from './TitleWash';

/*
 * 文字可能疊在暈染上，用底色的柔光墊一層確保可讀；多層陰影沒有對應的內建 class。
 * 玻璃主題沒有暈染，虹彩光很淡，不需要柔光。
 */
const HALO =
  '[text-shadow:0_0_2px_var(--color-surface),0_0_6px_var(--color-surface),0_0_10px_var(--color-surface)] glass:text-shadow-none';

/**
 * 列表頁標題區：標題（類別名稱或「全部周邊」）、選了角色時的角色行、右側總件數。
 * total 為 null 代表還不知道（載入中或查詢失敗）。
 */
export function ItemsTitle({
  title,
  character,
  total,
  loading,
}: {
  title: string;
  character: CharacterFilter;
  total: number | null;
  loading: boolean;
}) {
  return (
    <div className='relative isolate mx-auto max-w-300'>
      {/* 切換角色時重新掛載，暈染（經典日式）和虹彩光（現代科技感）跟著重新暈開；兩者各自只在一個主題顯示 */}
      <TitleWash key={`wash-${character}`} character={character} />
      <GlassGlow key={`glow-${character}`} character={character} />

      <div className='relative z-1 flex items-center justify-between gap-4 px-5 pt-9 pb-8 md:px-12 md:pt-16 md:pb-13'>
        <div className='min-w-0'>
          <div className='flex items-center gap-2.5 md:gap-4'>
            <h1 className='m-0 min-w-0 font-mincho text-[22px] leading-[1.4] font-medium tracking-[.28em] text-ink-1 glass:tracking-[.26em] md:text-[30px]'>
              {title}
            </h1>
            <GlassMotif key={character} character={character} />
          </div>
          {character !== 'all' && (
            <p
              className={`mt-2 flex items-center gap-1.5 font-mincho text-[12px] tracking-[.3em] glass:font-medium glass:tracking-[.24em] ${INK_CLASS[character]} ${HALO}`}
            >
              <CharacterSeal character={character} className='size-4 shrink-0' />
              {FULL_NAME[character]}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 text-[12px] tracking-[.18em] whitespace-nowrap text-ink-3 tabular-nums glass:tracking-wider ${HALO}`}
        >
          {loading ? '—' : total !== null && `${total.toLocaleString()} 件`}
        </span>
      </div>
    </div>
  );
}
