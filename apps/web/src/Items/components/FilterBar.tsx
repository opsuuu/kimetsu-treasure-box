import { useState } from 'react';
import { ChevronDown, Minus, Plus } from 'lucide-react';
import { useHideOnScroll } from '@/hooks';
import type { Category } from '@/services/categories';
import type { CharacterFilter } from '../characters';
import { CharacterButtons } from './CharacterButtons';

/** 桌機直接列出的類別數；其餘收進「更多分類」。順序依後台的 display_order */
const VISIBLE_CATEGORY_COUNT = 10;

const STICKY =
  'sticky top-[calc(3.75rem+env(safe-area-inset-top))] md:top-[calc(4.5rem+env(safe-area-inset-top))] z-20 border-b border-line/70 bg-surface glass:border-white/80 glass:bg-white/50 glass:backdrop-blur-xl glass:backdrop-saturate-200';
const FIELD_LABEL = 'shrink-0 text-[11px] tracking-[.2em] text-ink-3 glass:tracking-widest';
const HIDE_TRANSITION =
  'transition-[translate,visibility] duration-250 ease-out motion-reduce:transition-none';

type FilterBarProps = {
  character: CharacterFilter;
  onCharacterChange: (key: CharacterFilter) => void;
  /** 類別 key；'all' 代表全部 */
  category: string;
  onCategoryChange: (key: string) => void;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: boolean;
};

/**
 * 列表頁篩選區。手機和桌機的版面差異大，兩份都輸出、用 CSS 依寬度顯示其中一份；
 * 沒顯示的那份是 display:none，螢幕閱讀器也不會讀到。
 */
export function FilterBar(props: FilterBarProps) {
  return (
    <>
      <MobileFilterBar {...props} />
      <DesktopFilterBar {...props} />
    </>
  );
}

/* 手機：角色按鈕＋類別下拉兩行；往下捲時藏到 Header 後面，往上捲出現 */
function MobileFilterBar({
  character,
  onCharacterChange,
  category,
  onCategoryChange,
  categories,
  categoriesLoading,
  categoriesError,
}: FilterBarProps) {
  const hidden = useHideOnScroll();
  const selectedName = categories.find(({ key }) => key === category)?.name_tw ?? '全部類別';

  return (
    <div
      className={`${STICKY} ${HIDE_TRANSITION} md:hidden ${
        // invisible：Header 是半透明的，藏在後面的篩選區不能透出來，也不該還能被 Tab 到
        hidden ? 'invisible -translate-y-full' : ''
      }`}
    >
      <div className='flex flex-col gap-1 px-4 pt-3 pb-1.5 glass:gap-2.5 glass:pb-3'>
        <CharacterButtons value={character} onChange={onCharacterChange} />

        <div className='flex min-w-0 items-center gap-3.5'>
          <span className={FIELD_LABEL}>類型</span>
          {categoriesError ? (
            <span className='text-[12px] tracking-[.12em] text-ink-3 glass:tracking-wider'>
              類別載入失敗
            </span>
          ) : (
            /*
             * 透明的原生 select 疊在顯示文字上：點下去叫出系統的選擇器，不用另外做下拉選單。
             * 玻璃主題整個 label 是膠囊，焦點框畫在膠囊上；膠囊不加模糊，篩選列本身已經是模糊層。
             */
            <label
              className={`group/select relative inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-2 font-mincho text-[14px] tracking-[.16em] text-ink-1 glass:min-h-10 glass:rounded-full glass:border glass:bg-white/50 glass:pr-3 glass:pl-4 glass:font-sans glass:tracking-wider glass:shadow-glass-pill glass:focus-within:outline-2 glass:focus-within:outline-offset-2 glass:focus-within:outline-mark ${
                category === 'all'
                  ? 'glass:border-white/80'
                  : 'glass:border-mark/35 glass:font-semibold glass:text-mark'
              }`}
            >
              <span
                className={`truncate border-b pb-0.5 group-focus-within/select:outline-2 group-focus-within/select:outline-offset-3 group-focus-within/select:outline-ink-1 glass:border-b-0 glass:pb-0 glass:group-focus-within/select:outline-0 ${
                  category === 'all' ? 'border-line' : 'border-mark'
                }`}
              >
                {selectedName}
              </span>
              <ChevronDown size={16} strokeWidth={1.4} className='shrink-0 text-ink-3' />
              {/* 16px 以上 iOS 才不會在點選時自動放大頁面 */}
              <select
                aria-label='商品類型'
                value={category}
                disabled={categoriesLoading}
                onChange={(e) => onCategoryChange(e.target.value)}
                className='absolute inset-0 size-full cursor-pointer text-[16px] opacity-0'
              >
                <option value='all'>全部類別</option>
                {categories.map(({ key, name_tw }) => (
                  <option key={key} value={key}>
                    {name_tw}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/* 桌機：「角色」「類型」兩列；類別用文字分頁，選取的那個加 1px 底線（玻璃主題是淡紫膠囊） */
function DesktopFilterBar({
  character,
  onCharacterChange,
  category,
  onCategoryChange,
  categories,
  categoriesLoading,
  categoriesError,
}: FilterBarProps) {
  const [expanded, setExpanded] = useState(false);
  const hidden = useHideOnScroll();
  const hiddenCount = Math.max(categories.length - VISIBLE_CATEGORY_COUNT, 0);

  let visible = expanded ? categories : categories.slice(0, VISIBLE_CATEGORY_COUNT);
  // 選中的類別被收起來時補在最後，才看得到目前選了什麼
  const selected = categories.find(({ key }) => key === category);
  if (selected && !visible.includes(selected)) visible = [...visible, selected];

  return (
    <div
      className={`${STICKY} ${HIDE_TRANSITION} hidden md:block ${
        // 手機橫拿也會用到桌機版，但畫面很矮，Header 加兩排篩選會吃掉大半高度，所以矮螢幕也往下捲就收起
        hidden
          ? '[@media(max-height:500px)]:invisible [@media(max-height:500px)]:-translate-y-full'
          : ''
      }`}
    >
      <div className='mx-auto flex max-w-300 flex-col gap-3 px-12 pt-4 pb-3 glass:gap-4 glass:pt-5.5 glass:pb-4.5'>
        <div className='flex items-center gap-7 glass:gap-8'>
          <span className={`${FIELD_LABEL} w-14`}>角色</span>
          <CharacterButtons value={character} onChange={onCharacterChange} />
        </div>

        {/* 玻璃膠囊本身就有分組感，玻璃主題拿掉兩排之間的分隔線 */}
        <div className='flex items-baseline gap-7 border-t border-line/55 pt-1.5 glass:items-center glass:gap-8 glass:border-t-0 glass:pt-0'>
          <span className={`${FIELD_LABEL} w-14`}>類型</span>
          {categoriesLoading || categoriesError ? (
            <span className='py-2 font-mincho text-[13px] tracking-[.14em] text-ink-3 glass:font-sans glass:tracking-wide'>
              {categoriesError ? '類別載入失敗' : '類別載入中⋯'}
            </span>
          ) : (
            <div className='flex flex-wrap gap-x-6.5 glass:gap-2'>
              <CategoryTab
                label='全部類別'
                selected={category === 'all'}
                onClick={() => onCategoryChange('all')}
              />
              {visible.map(({ key, name_tw }) => (
                <CategoryTab
                  key={key}
                  label={name_tw}
                  selected={category === key}
                  onClick={() => onCategoryChange(key)}
                />
              ))}
              {hiddenCount > 0 && (
                <button
                  type='button'
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                  className='inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-px py-2 font-mincho text-[13px] tracking-[.14em] text-ink-2 transition-colors glass:ml-2.5 glass:font-sans glass:tracking-wider hover:text-ink-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1'
                >
                  {expanded ? '收合' : `更多分類 ${hiddenCount}`}
                  {expanded ? (
                    <Minus size={14} strokeWidth={1.4} />
                  ) : (
                    <Plus size={14} strokeWidth={1.4} />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CategoryTab({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type='button'
      aria-pressed={selected}
      onClick={onClick}
      className={`relative min-h-10 cursor-pointer px-px py-2 font-mincho text-[13px] tracking-[.14em] whitespace-nowrap transition-colors hover:text-ink-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1 glass:min-h-8.5 glass:rounded-full glass:border glass:px-3 glass:py-1.5 glass:font-sans glass:tracking-wide glass:focus-visible:outline-mark ${
        selected
          ? // 底線右端扣掉最後一個字後面的字距，線才會和文字等寬
            "text-ink-1 after:absolute after:right-[calc(1px+.14em)] after:bottom-1.25 after:left-px after:h-px after:bg-mark after:content-[''] glass:border-mark/30 glass:bg-mark/12 glass:font-semibold glass:text-mark glass:after:hidden"
          : 'text-ink-3 glass:border-transparent glass:hover:bg-white/50'
      }`}
    >
      {label}
    </button>
  );
}
