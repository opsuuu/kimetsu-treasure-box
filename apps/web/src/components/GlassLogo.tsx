import { useId } from 'react';

/* 蝴蝶的左右兩對翅膀（和舊版角色印的蝴蝶同形狀），24×24 座標 */
const WING_LEFT = [
  'M11.4 11C10 6 6.5 3.6 4 4.6 1.8 5.6 2.6 9.6 5.2 11c2 1 4.4.8 6.2.6Z',
  'M11.4 12.6c-2.4.2-5 1.4-5.4 3.8-.3 2.2 1.8 3.2 3.6 1.6 1.2-1.1 1.7-3.4 1.8-5.4Z',
];
const WING_RIGHT = [
  'M12.6 11c1.4-5 4.9-7.4 7.4-6.4 2.2 1 1.4 5-1.2 6.4-2 1-4.4.8-6.2.6Z',
  'M12.6 12.6c2.4.2 5 1.4 5.4 3.8.3 2.2-1.8 3.2-3.6 1.6-1.2-1.1-1.7-3.4-1.8-5.4Z',
];

/**
 * 現代科技感主題的 logo：沿用原 logo「蝴蝶停在水波紋上方」的構圖（忍遇見義勇的水），
 * 放進一枚玻璃圓片；紫藤與浪紋省略，32px 也看得清楚。經典日式仍用 /logo.png。純裝飾。
 */
export function GlassLogo({ className }: { className?: string }) {
  const uid = `glass-logo-${useId()}`;
  const discId = `${uid}-disc`;
  const rippleId = `${uid}-ripple`;
  const clipId = `${uid}-clip`;
  const wingId = `${uid}-wing`;

  return (
    <svg
      viewBox='0 0 64 64'
      aria-hidden='true'
      className={`overflow-visible drop-shadow-[0_3px_6px_rgb(90_73_176/0.22)] ${className ?? ''}`}
    >
      <defs>
        <radialGradient id={discId} cx='.35' cy='.3' r='.8'>
          <stop offset='0' stopColor='#fff' stopOpacity={0.95} />
          <stop offset='.6' stopColor='#ece6fb' stopOpacity={0.85} />
          <stop offset='1' stopColor='#d6e4f8' stopOpacity={0.9} />
        </radialGradient>
        <linearGradient id={rippleId} x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0' stopColor='#3f8fd8' />
          <stop offset='1' stopColor='#8fd0ee' />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx='32' cy='32' r='29' />
        </clipPath>
        <linearGradient id={wingId} gradientUnits='userSpaceOnUse' x1='0' y1='4' x2='0' y2='19.5'>
          <stop offset='0' stopColor='#a77fd6' stopOpacity={0.85} />
          <stop offset='.6' stopColor='#c9a6e4' stopOpacity={0.78} />
          <stop offset='1' stopColor='#a9dcc8' stopOpacity={0.88} />
        </linearGradient>
      </defs>

      {/* 玻璃圓片 */}
      <circle cx='32' cy='32' r='30' fill={`url(#${discId})`} stroke='#fff' strokeWidth={1.6} />
      <circle
        cx='32'
        cy='32'
        r='27.2'
        fill='none'
        stroke='#c9b8ec'
        strokeOpacity={0.7}
        strokeWidth={0.7}
      />

      {/* 水波紋 */}
      <g clipPath={`url(#${clipId})`} fill='none' strokeLinecap='round'>
        <ellipse
          cx='32'
          cy='45'
          rx='17'
          ry='3.8'
          stroke={`url(#${rippleId})`}
          strokeWidth={1.2}
          opacity={0.55}
        />
        <ellipse
          cx='32'
          cy='45'
          rx='10.5'
          ry='2.4'
          stroke={`url(#${rippleId})`}
          strokeWidth={1.3}
          opacity={0.8}
        />
        <ellipse cx='32' cy='45' rx='4.4' ry='1' stroke='#3f8fd8' strokeWidth={1.3} />
        <path
          d='M4 56q5-3.6 10 0t10 0 10 0 10 0 10 0 10 0'
          stroke='#5d9fe0'
          strokeWidth={1.1}
          opacity={0.5}
        />
      </g>

      {/* 紫色玻璃蝴蝶 */}
      <g transform='translate(32 26) rotate(-8) scale(1.6) translate(-12 -12)'>
        <g
          stroke='#fff'
          strokeOpacity={0.95}
          strokeWidth={0.45}
          strokeLinejoin='round'
          fill={`url(#${wingId})`}
        >
          {[...WING_LEFT, ...WING_RIGHT].map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <path
          d='M4.8 6.1c1.2-1 2.9-1 4 .3'
          fill='none'
          stroke='#fff'
          strokeWidth={0.55}
          strokeLinecap='round'
          opacity={0.95}
        />
        <path d='M12 9.6v7' stroke='#4a3470' strokeWidth={0.7} strokeLinecap='round' />
      </g>

      {/* 圓片左上的高光 */}
      <path
        d='M12.5 21A22 22 0 0 1 26 10'
        fill='none'
        stroke='#fff'
        strokeWidth={2.2}
        strokeLinecap='round'
        opacity={0.9}
      />
    </svg>
  );
}
