import { useId } from 'react';
import type { CharacterFilter } from '../characters';

/** 每團色塊：[顏色, cx, cy, rx, ry]，座標以 800×240 的 viewBox 為準 */
type Blob = [string, number, number, number, number];

/* 配色取自角色：全部是藍紫、義勇是水色、忍是羽織的粉紫與青磁綠、共同左藍右粉 */
const WASH: Record<CharacterFilter, Blob[]> = {
  all: [
    ['#c9d6ef', 600, 120, 250, 105],
    ['#e4cfea', 210, 110, 240, 100],
    ['#f1e4ee', 410, 60, 200, 70],
  ],
  giyu: [
    ['#9dbfe6', 560, 110, 270, 115],
    ['#4a80c4', 690, 70, 150, 80],
    ['#b9c4ea', 190, 70, 150, 60],
    ['#d4edf6', 360, 140, 250, 80],
  ],
  shinobu: [
    ['#f2c6cf', 560, 105, 260, 110],
    ['#dcc6ec', 700, 70, 160, 85],
    ['#cfe6dc', 210, 130, 190, 65],
    ['#fae6ea', 380, 50, 220, 70],
  ],
  both: [
    ['#a7c2e3', 180, 105, 240, 110],
    ['#7fa5d2', 90, 60, 130, 70],
    ['#f2c6cf', 630, 105, 240, 110],
    ['#dcc6ec', 730, 60, 140, 70],
    ['#ebe2f1', 405, 95, 170, 80],
  ],
};

/* 不同角色換不同的雜訊種子，暈開的邊緣形狀才不會每次都一樣 */
const SEED: Record<CharacterFilter, number> = { all: 3, giyu: 7, shinobu: 11, both: 5 };

/**
 * 標題文字後方的水彩暈染。
 * 色塊先用 turbulence 位移出不規則的邊、再模糊，最後疊一層細雜訊當紙紋；
 * 外框用放射狀遮罩淡出成頁面底色，不留色塊邊界。
 * 每次掛載會暈開（bloom）一次，要重播就讓元件重新掛載；開了「減少動態」時直接顯示。
 */
export function TitleWash({ character }: { character: CharacterFilter }) {
  // 同一頁可能同時有多個 SVG filter，id 不能重複
  const uid = useId();
  const washId = `wash-${uid}`;
  const grainId = `grain-${uid}`;

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute top-3.5 left-1 z-0 glass:hidden h-[72%] w-[min(330px,78%)] overflow-hidden mask-radial-closest-side mask-radial-from-25% mask-radial-to-72% motion-safe:animate-wash-bloom md:top-8.5 md:left-5 md:h-[64%] md:w-105'
    >
      <svg
        viewBox='0 0 800 240'
        preserveAspectRatio='xMidYMid slice'
        className='absolute inset-0 size-full'
      >
        <defs>
          <filter id={washId} x='-30%' y='-30%' width='160%' height='160%'>
            <feTurbulence
              type='fractalNoise'
              baseFrequency='.008 .014'
              numOctaves={4}
              seed={SEED[character]}
              result='t'
            />
            <feDisplacementMap
              in='SourceGraphic'
              in2='t'
              scale={80}
              xChannelSelector='R'
              yChannelSelector='G'
            />
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={grainId}>
            <feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves={2} seed={2} />
            <feColorMatrix values='0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .32  0 0 0 .09 0' />
          </filter>
        </defs>
        <g filter={`url(#${washId})`}>
          {WASH[character].map(([color, cx, cy, rx, ry]) => (
            <ellipse
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={color}
              opacity={0.78}
            />
          ))}
        </g>
        <rect width='800' height='240' filter={`url(#${grainId})`} />
      </svg>
    </div>
  );
}
