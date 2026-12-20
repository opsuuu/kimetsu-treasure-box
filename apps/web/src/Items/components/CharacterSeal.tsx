import { useId, useState, type AnimationEvent, type CSSProperties } from 'react';
import {
  BOTH_RING,
  BOTH_TEAR,
  BOTH_WINGS_LEFT,
  BOTH_WINGS_RIGHT,
  GIYU_INNER,
  GIYU_MIDS,
  GIYU_OUTER,
  GIYU_RAYS,
  GIYU_TEAR_FULL,
  GIYU_TEAR_SIMPLE,
  SHINOBU_RING,
  SHINOBU_TEAR_FULL,
  SHINOBU_TEAR_SIMPLE,
  SHINOBU_WINGS_LEFT,
  SHINOBU_WINGS_RIGHT,
  type Ellipse,
} from '../tsubaPaths';

export type SealCharacter = 'giyu' | 'shinobu' | 'both';

/*
 * 角色印的動態由外層加上 `group/seal` 的元素觸發：
 * 滑鼠移入（只在支援 hover 的裝置）或觸控按住時，義勇的刀鍔輕輕搖一下、忍刀鍔的翅膀往身體收。
 * 義勇的刀鍔是縱長六角形、水滴孔有方向，不能用旋轉一個角度的方式（停下來會歪），所以搖完一定回正。
 * 開了「減少動態」時一律不動。
 */
const TILT_MOTION = [
  '[transform-box:fill-box] origin-center',
  'motion-safe:group-hover/seal:animate-seal-tilt',
  'motion-safe:pointer-coarse:group-active/seal:animate-seal-tilt',
].join(' ');

const FLAP_MOTION = [
  '[transform-box:fill-box]',
  'motion-safe:group-hover/seal:animate-seal-flap',
  'motion-safe:pointer-coarse:group-active/seal:animate-seal-flap',
].join(' ');

/* 切換角色時的提示動態（cue）：只在掛載時播一次，要重播就讓元件重新掛載 */
const TILT_CUE = 'motion-safe:animate-seal-tilt';
const FLAP_CUE = 'motion-safe:animate-seal-flap';

/*
 * 線條漸層：經典日式兩端都是 currentColor（等於單色），現代科技感換成兩個角色色（D26 虹彩漸層線）。
 * 用 userSpaceOnUse，因為刀鍔的分割線有純垂直的線段，objectBoundingBox 遇到寬度 0 的線段會畫不出來。
 */
const STOP_START: Record<SealCharacter, string> = {
  giyu: '[stop-color:currentColor] glass:[stop-color:#1d5fa8]',
  shinobu: '[stop-color:currentColor] glass:[stop-color:#5e4590]',
  both: '[stop-color:currentColor] glass:[stop-color:#2f6690]',
};
const STOP_END: Record<SealCharacter, string> = {
  giyu: '[stop-color:currentColor] glass:[stop-color:#3f9ad8]',
  shinobu: '[stop-color:currentColor] glass:[stop-color:#9a7fd0]',
  both: '[stop-color:currentColor] glass:[stop-color:#7b5ea7]',
};

type CueProps = { cueClass: string; cueStyle?: CSSProperties };

/** 中央橢圓環外推 pad 的範圍挖空，翅膀交叉處被環蓋住、環和翅膀之間留一點縫 */
function RingClip({ id, ring, pad }: { id: string; ring: Ellipse; pad: number }) {
  const { cx, cy, rx, ry } = ring;
  return (
    <clipPath id={id}>
      <path
        clipRule='evenodd'
        d={`M-2-2H26V26H-2Z M${cx} ${cy - ry - pad}a${rx + pad} ${ry + pad} 0 1 0 .01 0Z`}
      />
    </clipPath>
  );
}

function ShinobuTsuba({
  clipId,
  wingsLeft,
  wingsRight,
  ring,
  tear,
  solidTear,
  cueClass,
  cueStyle,
}: CueProps & {
  clipId: string;
  wingsLeft: string;
  wingsRight: string;
  ring: Ellipse;
  tear: string;
  /** 小尺寸時水滴孔改成實心，環裡的空間不到 1px，畫線會糊成一團 */
  solidTear: boolean;
}) {
  return (
    <>
      <defs>
        <RingClip id={clipId} ring={ring} pad={solidTear ? 0.9 : 0.65} />
      </defs>
      {/* 左翅以靠身體的右緣為軸、右翅以左緣為軸，拍翅時往身體收 */}
      <g clipPath={`url(#${clipId})`} fill='currentColor' fillOpacity={0.14}>
        <path
          d={wingsLeft}
          className={`${FLAP_MOTION} ${cueClass} origin-right`}
          style={cueStyle}
        />
        <path
          d={wingsRight}
          className={`${FLAP_MOTION} ${cueClass} origin-left`}
          style={cueStyle}
        />
      </g>
      <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} />
      {solidTear ? (
        <path d={tear} fill='currentColor' stroke='none' />
      ) : (
        <path d={tear} strokeWidth={0.8} />
      )}
    </>
  );
}

/**
 * 角色印：義勇的刀鍔、忍的刀鍔、共同是義勇的六角外框裡放忍的刀鍔（形狀見 tsubaPaths）。
 * 線條和填色用 currentColor，顏色由外層的文字色決定（例如 text-giyu-ink）；玻璃主題的線條換成漸層。
 * 純裝飾（aria-hidden），角色名稱要由旁邊的文字提供。
 *
 * detail：simple 給 16px 左右（卡片、按鈕），義勇刀鍔只畫帶子的分割線；
 * full 給 30px 以上，再畫出每段帶子的 2 條細條。
 *
 * 給 cueDelayMs 時，掛載後等這段時間播一次 cue（刀鍔搖一下、翅膀拍一下）。
 * 播完就拿掉 cue 的 class 和延遲；否則 inline 的 animationDelay 會留著，之後 hover 的動態也會被延遲。
 */
export function CharacterSeal({
  character,
  className,
  cueDelayMs,
  detail = 'simple',
}: {
  character: SealCharacter;
  className?: string;
  cueDelayMs?: number;
  detail?: 'simple' | 'full';
}) {
  const uid = useId();
  const gradientId = `seal-ir-${uid}`;
  const clipId = `seal-clip-${uid}`;
  const [cueing, setCueing] = useState(cueDelayMs !== undefined);
  const cueStyle = cueing ? { animationDelay: `${cueDelayMs}ms` } : undefined;
  const tiltCue = cueing ? TILT_CUE : '';
  const flapCue = cueing ? FLAP_CUE : '';
  // 搖一下（seal-tilt）比拍翅長，有義勇刀鍔時要等它結束；只有忍刀鍔時等拍翅結束
  const lastCueAnimation = character === 'shinobu' ? 'seal-flap' : 'seal-tilt';
  const full = detail === 'full';

  const handleAnimationEnd = (e: AnimationEvent<SVGSVGElement>) => {
    if (cueing && e.animationName === lastCueAnimation) setCueing(false);
  };

  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke={`url(#${gradientId})`}
      strokeWidth={full ? 1.15 : 1.3}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      className={className}
      onAnimationEnd={handleAnimationEnd}
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits='userSpaceOnUse'
          x1='0'
          y1='0'
          x2='24'
          y2='24'
        >
          <stop offset='0' className={STOP_START[character]} />
          <stop offset='1' className={STOP_END[character]} />
        </linearGradient>
      </defs>
      {character === 'giyu' && (
        <g className={`${TILT_MOTION} ${tiltCue}`} style={cueStyle}>
          <path d={GIYU_OUTER} />
          {full ? (
            <>
              <path d={GIYU_INNER} />
              <path d={GIYU_RAYS} />
              <path d={GIYU_MIDS} strokeWidth={0.7} opacity={0.7} />
              <path d={GIYU_TEAR_FULL} fill='currentColor' fillOpacity={0.14} />
            </>
          ) : (
            <>
              <path d={GIYU_INNER} opacity={0.55} />
              <path d={GIYU_RAYS} opacity={0.55} />
              <path d={GIYU_TEAR_SIMPLE} fill='currentColor' stroke='none' />
            </>
          )}
        </g>
      )}
      {character === 'shinobu' && (
        <ShinobuTsuba
          clipId={clipId}
          wingsLeft={SHINOBU_WINGS_LEFT}
          wingsRight={SHINOBU_WINGS_RIGHT}
          ring={SHINOBU_RING}
          tear={full ? SHINOBU_TEAR_FULL : SHINOBU_TEAR_SIMPLE}
          solidTear={!full}
          cueClass={flapCue}
          cueStyle={cueStyle}
        />
      )}
      {character === 'both' && (
        <>
          <g className={`${TILT_MOTION} ${tiltCue}`} style={cueStyle}>
            <path d={GIYU_OUTER} />
          </g>
          <ShinobuTsuba
            clipId={clipId}
            wingsLeft={BOTH_WINGS_LEFT}
            wingsRight={BOTH_WINGS_RIGHT}
            ring={BOTH_RING}
            tear={BOTH_TEAR}
            solidTear
            cueClass={flapCue}
            cueStyle={cueStyle}
          />
        </>
      )}
    </svg>
  );
}
