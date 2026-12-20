import { useId } from 'react';
import {
  BOTH_RING,
  BOTH_TEAR,
  BOTH_WINGS_LEFT,
  BOTH_WINGS_RIGHT,
  GIYU_BANDS,
  GIYU_INNER,
  GIYU_OUTER,
  GIYU_TEAR_FULL,
  SHINOBU_RING,
  SHINOBU_TEAR_FULL,
  SHINOBU_WINGS_LEFT,
  SHINOBU_WINGS_RIGHT,
  type Ellipse,
} from '../tsubaPaths';
import type { SealCharacter } from './CharacterSeal';

/*
 * 官方刀鍔的配色（PRODUCT.md「刀鍔與角色印」）：
 * 義勇是酒紅帶子、石板灰中央、深藍黑側面；忍是橘金外框與中央環、水藍翅膀。
 */
const WINE = '#8B3947';
const SLATE = '#66666A';
const SIDE = '#292D38';
const GOLD = '#D99A43';
const AQUA = '#80C8D5';
/* 水滴孔透出後面的光感底 */
const HOLE = '#f3f0fc';

function GiyuGlass({ uid, withFace }: { uid: string; withFace: boolean }) {
  const faceId = `${uid}-face`;
  return (
    <>
      <defs>
        <linearGradient id={faceId} x1='1' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#b9b9c0' stopOpacity={0.9} />
          <stop offset='1' stopColor={SLATE} stopOpacity={0.86} />
        </linearGradient>
      </defs>
      {/* 往下錯開一點的深藍黑外形，當作刀鍔的厚度（側面） */}
      <path d={GIYU_OUTER} transform='translate(0 .7)' fill={SIDE} fillOpacity={0.7} />
      <path d={GIYU_OUTER} fill='#fff' fillOpacity={0.55} />
      <g stroke='#fff' strokeOpacity={0.9} strokeWidth={0.3} strokeLinejoin='round' fill={WINE}>
        {GIYU_BANDS.map(([outer, inner]) => (
          <g key={outer}>
            <path d={outer} fillOpacity={0.86} />
            <path d={inner} fillOpacity={0.74} />
          </g>
        ))}
      </g>
      {withFace && (
        <>
          <path
            d={GIYU_INNER}
            fill={`url(#${faceId})`}
            stroke='#fff'
            strokeOpacity={0.85}
            strokeWidth={0.35}
            strokeLinejoin='round'
          />
          <path
            d={GIYU_TEAR_FULL}
            fill={HOLE}
            fillOpacity={0.85}
            stroke={SIDE}
            strokeOpacity={0.6}
            strokeWidth={0.3}
          />
        </>
      )}
      {/* 白色亮邊與左上的一道高光 */}
      <path
        d={GIYU_OUTER}
        fill='none'
        stroke='#fff'
        strokeOpacity={0.95}
        strokeWidth={0.5}
        strokeLinejoin='round'
      />
      <path
        d='M5.6 6.4 11.4 2.6'
        stroke='#fff'
        strokeWidth={0.8}
        strokeLinecap='round'
        opacity={0.85}
      />
    </>
  );
}

function ShinobuGlass({
  uid,
  wingsLeft,
  wingsRight,
  ring,
  tear,
  wingClassName,
}: {
  uid: string;
  wingsLeft: string;
  wingsRight: string;
  ring: Ellipse;
  tear: string;
  wingClassName: string;
}) {
  const wingId = `${uid}-wing`;
  const clipId = `${uid}-clip`;
  const { cx, cy, rx, ry } = ring;
  // 線寬跟著環的大小縮放，共同裡縮小的刀鍔外框才不會比例過粗
  const k = rx / SHINOBU_RING.rx;
  return (
    <>
      <defs>
        <linearGradient id={wingId} gradientUnits='userSpaceOnUse' x1='0' y1='3' x2='0' y2='21'>
          <stop offset='0' stopColor='#d4eef2' stopOpacity={0.92} />
          <stop offset='1' stopColor={AQUA} stopOpacity={0.88} />
        </linearGradient>
        <clipPath id={clipId}>
          <path
            clipRule='evenodd'
            d={`M-2-2H26V26H-2Z M${cx} ${cy - ry - 0.3}a${rx + 0.3} ${ry + 0.3} 0 1 0 .01 0Z`}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} strokeLinejoin='round'>
        {/* 左右翅膀分開，拍翅時各自往身體（中央）收 */}
        {[
          [wingsLeft, 'origin-right'],
          [wingsRight, 'origin-left'],
        ].map(([d, origin]) => (
          <g key={origin} className={`[transform-box:fill-box] ${origin} ${wingClassName}`}>
            <path d={d} fill={`url(#${wingId})`} stroke={GOLD} strokeWidth={1.05 * k} />
            <path d={d} fill='none' stroke='#fff' strokeOpacity={0.7} strokeWidth={0.25 * k} />
          </g>
        ))}
      </g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={GOLD}
        fillOpacity={0.92}
        stroke='#fff'
        strokeOpacity={0.8}
        strokeWidth={0.3 * k}
      />
      <path d={tear} fill={HOLE} fillOpacity={0.85} />
    </>
  );
}

/**
 * 玻璃主題的刀鍔物件（標題旁、空狀態）：義勇與忍的官方刀鍔，共同是義勇的帶子外圈裡放忍的刀鍔。
 * 形狀和角色印相同，差在用官方配色的半透明面、白色亮邊和側面厚度。純裝飾。
 * wingClassName 加在忍刀鍔的左右翅膀上（例如拍翅動畫），義勇的刀鍔沒有翅膀。
 */
export function GlassTsuba({
  character,
  className,
  wingClassName = '',
}: {
  character: SealCharacter;
  className?: string;
  wingClassName?: string;
}) {
  // 同一頁會有好幾個物件，漸層和 clipPath 的 id 不能重複
  const uid = `glass-tsuba-${useId()}`;
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className={`overflow-visible ${className ?? ''}`}>
      {character === 'giyu' && <GiyuGlass uid={uid} withFace />}
      {character === 'shinobu' && (
        <ShinobuGlass
          uid={uid}
          wingsLeft={SHINOBU_WINGS_LEFT}
          wingsRight={SHINOBU_WINGS_RIGHT}
          ring={SHINOBU_RING}
          tear={SHINOBU_TEAR_FULL}
          wingClassName={wingClassName}
        />
      )}
      {character === 'both' && (
        <>
          <GiyuGlass uid={uid} withFace={false} />
          <ShinobuGlass
            uid={uid}
            wingsLeft={BOTH_WINGS_LEFT}
            wingsRight={BOTH_WINGS_RIGHT}
            ring={BOTH_RING}
            tear={BOTH_TEAR}
            wingClassName={wingClassName}
          />
        </>
      )}
    </svg>
  );
}
