import type { CharacterFilter } from '../characters';
import { GlassTsuba } from './GlassTsuba';

/* 物件的影子帶一點各自的顏色 */
const SHADOW: Record<Exclude<CharacterFilter, 'all'>, string> = {
  giyu: 'drop-shadow-[0_8px_10px_rgb(41_45_56/0.3)]',
  shinobu: 'drop-shadow-[0_8px_10px_rgb(94_69_144/0.3)]',
  both: 'drop-shadow-[0_8px_10px_rgb(90_84_134/0.32)]',
};

const WING_FLAP = 'motion-safe:animate-glass-flap';

/**
 * 玻璃主題標題旁的母題物件，和標題放在同一列（外層是 flex row）。
 * 不用 absolute 疊在標題右邊：類別名稱很長時會蓋住右側的件數；放在同一列時標題會自己換行。
 * 物件比標題高，用負的上下 margin 抵掉多出來的高度，標題區的高度才不會被撐開。
 * 全部：兩把刀鍔分開並排，比較小、比較淡（每次進站都會看到，不能太搶）；
 * 共同：合成一個（義勇的帶子外圈裡放忍的刀鍔）。
 * 每次掛載浮進來一次，浮到定位時忍的刀鍔拍一下翅膀；要重播就讓元件重新掛載。開了「減少動態」時直接顯示、不拍翅。
 */
export function GlassMotif({ character }: { character: CharacterFilter }) {
  const base = 'pointer-events-none hidden shrink-0 glass:flex motion-safe:animate-glass-pop';

  if (character === 'all') {
    return (
      <span aria-hidden='true' className={`${base} -my-1 items-center opacity-80 md:-my-1.5`}>
        <GlassTsuba character='giyu' className={`size-9.5 md:size-13 ${SHADOW.giyu}`} />
        <GlassTsuba
          character='shinobu'
          className={`-ml-1 size-9.5 md:size-13 ${SHADOW.shinobu}`}
          wingClassName={WING_FLAP}
        />
      </span>
    );
  }

  return (
    <span aria-hidden='true' className={`${base} -my-3 md:-my-4.5`}>
      <GlassTsuba
        character={character}
        className={`size-14 md:size-19.5 ${SHADOW[character]}`}
        wingClassName={WING_FLAP}
      />
    </span>
  );
}
