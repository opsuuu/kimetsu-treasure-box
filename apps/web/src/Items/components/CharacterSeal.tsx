export type SealCharacter = 'giyu' | 'shinobu' | 'both';

/*
 * 角色印的動態由外層加上 `group/seal` 的元素觸發：
 * 滑鼠移入（只在支援 hover 的裝置）或觸控按住時，刀鍔轉 60°、蝴蝶拍翅。
 * 六角形轉 60° 後外形和原本一樣，所以放開後不會停在歪掉的角度。
 * 開了「減少動態」時一律不動。
 */
const TSUBA_MOTION = [
  '[transform-box:fill-box] origin-center',
  'motion-safe:transition-transform motion-safe:duration-800 motion-safe:ease-[cubic-bezier(.16,1,.3,1)]',
  'motion-safe:group-hover/seal:[transform:rotate(60deg)]',
  'motion-safe:pointer-coarse:group-active/seal:[transform:rotate(60deg)]',
].join(' ');

const FLAP_MOTION = [
  '[transform-box:fill-box]',
  'motion-safe:group-hover/seal:animate-seal-flap',
  'motion-safe:pointer-coarse:group-active/seal:animate-seal-flap',
].join(' ');

const HEXAGON_PATH = 'M12 2.2 20.5 7.1v9.8L12 21.8 3.5 16.9V7.1Z';

function Butterfly() {
  return (
    <>
      {/* 左翅以靠身體的右緣為軸、右翅以左緣為軸，拍翅時往身體收 */}
      <g className={`${FLAP_MOTION} origin-right`} fill='currentColor' fillOpacity={0.14}>
        <path d='M11.4 11C10 6 6.5 3.6 4 4.6 1.8 5.6 2.6 9.6 5.2 11c2 1 4.4.8 6.2.6Z' />
        <path d='M11.4 12.6c-2.4.2-5 1.4-5.4 3.8-.3 2.2 1.8 3.2 3.6 1.6 1.2-1.1 1.7-3.4 1.8-5.4Z' />
      </g>
      <g className={`${FLAP_MOTION} origin-left`} fill='currentColor' fillOpacity={0.14}>
        <path d='M12.6 11c1.4-5 4.9-7.4 7.4-6.4 2.2 1 1.4 5-1.2 6.4-2 1-4.4.8-6.2.6Z' />
        <path d='M12.6 12.6c2.4.2 5 1.4 5.4 3.8.3 2.2-1.8 3.2-3.6 1.6-1.2-1.1-1.7-3.4-1.8-5.4Z' />
      </g>
      <path d='M12 9.6v7M12 9.6c-.3-2-1.2-3.5-2.4-4.3M12 9.6c.3-2 1.2-3.5 2.4-4.3' />
    </>
  );
}

/**
 * 角色印：義勇是六角刀鍔、忍是蝴蝶、共同是刀鍔裡停著蝴蝶。
 * 線條用 currentColor，顏色由外層的文字色決定（例如 text-giyu-ink）。
 * 純裝飾（aria-hidden），角色名稱要由旁邊的文字提供。
 */
export function CharacterSeal({
  character,
  className,
}: {
  character: SealCharacter;
  className?: string;
}) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.3}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      className={className}
    >
      {character === 'giyu' && (
        <g className={TSUBA_MOTION}>
          <path d={HEXAGON_PATH} />
          <path d='M12 7.6 15.8 9.8v4.4L12 16.4 8.2 14.2V9.8Z' opacity={0.5} />
          <path d='M12 9.4 12.9 12 12 14.6 11.1 12Z' />
        </g>
      )}
      {character === 'shinobu' && <Butterfly />}
      {character === 'both' && (
        <>
          <g className={TSUBA_MOTION}>
            <path d={HEXAGON_PATH} />
          </g>
          <g transform='translate(12 12.4) scale(.6) translate(-12 -12)'>
            <Butterfly />
          </g>
        </>
      )}
    </svg>
  );
}
