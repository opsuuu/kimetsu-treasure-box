import { CHARACTER_FILTERS, type CharacterFilter } from '../characters';
import { CharacterSeal } from './CharacterSeal';

/*
 * 選中時的淡底是「文字色（角色色）7% 混白色」的實色。
 * 不能用 bg-giyu-ink/7 這類半透明色：會透出米色頁面底色，變得偏灰褐、比未選中的白按鈕還暗。
 * class 要完整寫出來，Tailwind 靜態掃描原始碼，用變數拼接的 class 不會產生 CSS。
 */
const TINT_BG = 'bg-[color-mix(in_srgb,currentColor_7%,white)]';

/* 選中時字、框、淡底都換成角色色；「全部」用主要文字色 */
const SELECTED_CLASS: Record<CharacterFilter, string> = {
  all: `border-ink-1 text-ink-1 ${TINT_BG}`,
  giyu: `border-giyu-ink text-giyu-ink ${TINT_BG}`,
  shinobu: `border-shinobu-ink text-shinobu-ink ${TINT_BG}`,
  // 漸層框要用兩層背景（padding-box 填底、border-box 畫框），Tailwind 沒有對應的內建 class
  both: 'border-transparent text-both-ink [background:linear-gradient(color-mix(in_srgb,currentColor_7%,white),color-mix(in_srgb,currentColor_7%,white))_padding-box,linear-gradient(90deg,var(--color-giyu-ink),var(--color-shinobu-ink))_border-box]',
};

const HOVER_BORDER_CLASS: Record<CharacterFilter, string> = {
  all: 'hover:border-ink-1/60',
  giyu: 'hover:border-giyu-ink/60',
  shinobu: 'hover:border-shinobu-ink/60',
  both: 'hover:border-both-ink/60',
};

/** 角色篩選按鈕列；手機和桌機的篩選區共用 */
export function CharacterButtons({
  value,
  onChange,
}: {
  value: CharacterFilter;
  onChange: (key: CharacterFilter) => void;
}) {
  return (
    <div className='flex gap-1.5 md:gap-2'>
      {CHARACTER_FILTERS.map(({ key, label }) => {
        const selected = value === key;
        return (
          <button
            key={key}
            type='button'
            aria-pressed={selected}
            onClick={() => onChange(key)}
            className={`group/seal inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.25 rounded-xs border px-2.5 font-mincho text-[13px] tracking-[.1em] whitespace-nowrap transition-[color,border-color,background-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1 md:gap-1.75 md:px-4 md:text-[14px] md:tracking-[.16em] ${
              selected
                ? SELECTED_CLASS[key]
                : `border-line bg-white text-ink-2 hover:text-ink-1 ${HOVER_BORDER_CLASS[key]}`
            }`}
          >
            {key !== 'all' && <CharacterSeal character={key} className='size-4 shrink-0' />}
            {label}
          </button>
        );
      })}
    </div>
  );
}
