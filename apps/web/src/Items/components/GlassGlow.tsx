import type { CharacterFilter } from '../characters';

/*
 * 三團光的顏色取自角色母題：全部是淡藍紫粉、義勇是半半羽織的酒紅＋龜甲綠＋靛藍、
 * 忍以紫為主（和蝴蝶同色系）加一點青磁綠、共同是藍＋櫻粉＋淡紫
 */
const GLOW: Record<CharacterFilter, [string, string, string]> = {
  all: ['#c4d4f6', '#dccaf3', '#f3d3e2'],
  giyu: ['#d49ba5', '#9cc9ad', '#86a9e2'],
  shinobu: ['#cdb0f2', '#b99ae8', '#cfe9dc'],
  both: ['#93bdec', '#f3b9c5', '#d9c8f2'],
};

/**
 * 玻璃主題標題後面的虹彩光（經典日式的位置是 TitleWash 的水彩暈染）。
 * 往下捲時會從玻璃 Header 後面透出來。每次掛載會暈開一次，要重播就讓元件重新掛載；
 * 開了「減少動態」時直接顯示。
 */
export function GlassGlow({ character }: { character: CharacterFilter }) {
  const [c1, c2, c3] = GLOW[character];
  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute top-1 -left-3.5 z-0 hidden h-37.5 w-[min(330px,86%)] glass:block motion-safe:animate-wash-bloom md:top-7 md:left-2 md:h-47.5 md:w-117.5'
    >
      <i
        className='absolute top-[20%] left-[4%] h-[62%] w-[48%] rounded-full opacity-90 blur-xl md:blur-2xl'
        style={{ backgroundColor: c1 }}
      />
      <i
        className='absolute top-[2%] left-[34%] h-[58%] w-[42%] rounded-full opacity-90 blur-xl md:blur-2xl'
        style={{ backgroundColor: c2 }}
      />
      <i
        className='absolute top-[36%] left-[58%] h-[52%] w-[36%] rounded-full opacity-90 blur-xl md:blur-2xl'
        style={{ backgroundColor: c3 }}
      />
    </div>
  );
}
