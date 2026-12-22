import { useId } from 'react';
import { seeded } from '../../heroShared';
import {
  BOTH_RING,
  BOTH_TEAR,
  BOTH_WINGS_LEFT,
  BOTH_WINGS_RIGHT,
  GIYU_INNER,
  GIYU_OUTER,
  GIYU_RAYS,
  GIYU_TEAR_FULL,
  SHINOBU_RING,
  SHINOBU_TEAR_FULL,
  SHINOBU_WINGS_LEFT,
  SHINOBU_WINGS_RIGHT,
} from '@/Items/tsubaPaths';

/*
 * 首頁 Hero 的素材與母題（青海波、紫藤、蝴蝶、刀鍔）。/design/hero 探索頁的 A、C 方案也沿用這裡的元件。
 * 蝴蝶拍翅（hero-flap）與紫藤擺動（hero-wis-sway）的樣式寫在 classicHero.css。
 */

/* ---------- 青海波 ---------- */

export function Seigaiha({
  id,
  color,
  opacity = 1,
  size = 48,
}: {
  id: string;
  color: string;
  opacity?: number;
  size?: number;
}) {
  const h = size / 2;
  const arcs = [1, 0.75, 0.5, 0.25].map((k) => k * h);
  const ring = (cx: number, cy: number) =>
    arcs.map((r) => (
      <path key={`${cx}-${cy}-${r}`} d={`M${cx - r} ${cy}a${r} ${r} 0 0 1 ${r * 2} 0`} />
    ));
  return (
    <svg
      className='pointer-events-none absolute inset-0 size-full'
      aria-hidden='true'
      style={{ opacity }}
    >
      <defs>
        <pattern id={id} width={size} height={h} patternUnits='userSpaceOnUse'>
          <g fill='none' stroke={color} strokeWidth='1'>
            {ring(0, h)}
            {ring(size, h)}
            {ring(h, h * 1.5)}
            {ring(h, h * 0.5)}
          </g>
        </pattern>
      </defs>
      <rect width='100%' height='100%' fill={`url(#${id})`} />
    </svg>
  );
}

/* ---------- 紫藤 ---------- */

const WISTERIA_COLORS = {
  classic: ['#6a48a2', '#8564bb', '#a184d2', '#bda6e4', '#d6c7f2', '#ece4fb'],
  glass: ['#8c74d8', '#a58fe6', '#bba8ef', '#cfc0f5', '#e0d6fa', '#f0eafd'],
};

/**
 * 依種子產生的紫藤花串。lengthAt(x) 回傳 0～1，決定該位置花串的長度比例，
 * 用來讓花串避開文字或人物的臉。
 */
export function Wisteria({
  width,
  height,
  count,
  seed,
  lengthAt = () => 1,
  palette = 'classic',
  className,
  branch = true,
  sway = false,
}: {
  width: number;
  height: number;
  count: number;
  seed: number;
  lengthAt?: (x: number) => number;
  palette?: keyof typeof WISTERIA_COLORS;
  className?: string;
  branch?: boolean;
  /** 每串花各自以頂端為軸持續擺動，週期與起始相位都不同，看起來才不會整片同步晃 */
  sway?: boolean;
}) {
  const r = seeded(seed);
  const colors = WISTERIA_COLORS[palette];
  const racemes = Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.5) / count) * width + (r() - 0.5) * (width / count) * 0.9;
    const len = height * lengthAt(x / width) * (0.45 + r() * 0.55);
    const n = Math.max(3, Math.round(len / 7));
    // 花串上寬下尖：上段每列兩朵、往外散開；顏色上淡下深（尾端是還沒開的花苞）
    const petals = Array.from({ length: n }, (_, j) => {
      const t = j / n;
      const size = (1 - t * 0.72) * 4.8 * (0.8 + r() * 0.4);
      const spread = (1 - t) * 5.5;
      const sway = Math.sin(t * 3 + i) * 3 * t;
      const row = t < 0.55 ? [-1, 1] : [0];
      return row.map((side) => ({
        cx: x + side * (spread + r() * 2) + sway + (r() - 0.5) * 2,
        cy: 6 + j * (len / n) + (r() - 0.5) * 2,
        rx: size,
        ry: size * 0.72,
        fill: colors[Math.min(5, Math.max(0, 5 - Math.floor(t * 5.6 + r() * 0.9)))],
      }));
    }).flat();
    return { x, len, petals, op: 0.55 + r() * 0.45, dur: 4.8 + r() * 2.6, phase: r() };
  });
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden='true'
      preserveAspectRatio='xMidYMin slice'
    >
      {branch && (
        <path
          d={`M-10 6 C${width * 0.3} 14 ${width * 0.6} -2 ${width + 10} 8`}
          fill='none'
          stroke={palette === 'classic' ? '#7a6248' : '#b7a9e0'}
          strokeWidth='2.2'
          strokeLinecap='round'
          opacity='.7'
        />
      )}
      {racemes.map((rc, i) => (
        <g
          key={i}
          opacity={rc.op}
          className={sway ? 'hero-wis-sway' : undefined}
          style={
            sway
              ? { animationDuration: `${rc.dur}s`, animationDelay: `${-rc.phase * rc.dur}s` }
              : undefined
          }
        >
          <path
            d={`M${rc.x} 6 L${rc.x} ${rc.len}`}
            stroke={colors[0]}
            strokeWidth='.6'
            opacity='.5'
          />
          {rc.petals.map((p, j) => (
            <ellipse key={j} {...p} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ---------- 蝴蝶 ---------- */

const BF_UPPER = 'M0 -1C-4 -13 -17 -16 -18 -7C-18.6 -1 -9 2 0 0Z';
const BF_LOWER = 'M0 1C-6 3 -13 8 -11 13C-9 17 -3 10 0 3Z';

/** 原創的蝴蝶剪影，翅膀以身體為軸拍動：預設拍幾下就停、翅膀張開；給 restAt 則停下後持續慢慢開合 */
export function Butterfly({
  size,
  colors,
  className,
  flaps = 4,
  delay = 0,
  restAt,
  restPeriod = 3.2,
}: {
  size: number;
  colors: [string, string];
  className?: string;
  flaps?: number;
  delay?: number;
  /** 停下後持續慢慢開合翅膀：從第幾秒開始（通常是飛到定點的時間），不給就拍完幾下後停住 */
  restAt?: number;
  /** 停著時一輪開合的週期（秒），不同蝴蝶給不同值才不會同步 */
  restPeriod?: number;
}) {
  const uid = useId();
  const flapStyle =
    restAt === undefined
      ? { animationIterationCount: flaps, animationDelay: `${delay}s` }
      : {
          animation: `hero-flap-k .34s ease-in-out ${delay}s ${flaps}, hero-flap-rest ${restPeriod}s ease-in-out ${restAt}s infinite`,
        };
  return (
    <svg
      className={className}
      width={size}
      height={size * 0.8}
      viewBox='-20 -17 40 34'
      aria-hidden='true'
    >
      <defs>
        <linearGradient id={`${uid}g`} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor={colors[0]} />
          <stop offset='1' stopColor={colors[1]} />
        </linearGradient>
      </defs>
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <g className='hero-flap' style={flapStyle}>
            <path d={BF_UPPER} fill={`url(#${uid}g)`} opacity='.92' />
            <path d={BF_LOWER} fill={`url(#${uid}g)`} opacity='.8' />
            <path
              d='M-2 -2C-7 -8 -12 -10 -15 -7'
              stroke='#fff'
              strokeWidth='.7'
              fill='none'
              opacity='.6'
            />
          </g>
        </g>
      ))}
      <ellipse rx='1' ry='6.5' fill='#3a2d4c' />
    </svg>
  );
}

/* ---------- 刀鍔 ---------- */

export function GiyuTsuba({ size, className }: { size: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <path d={GIYU_OUTER} fill='#8B3947' />
      <path d={GIYU_INNER} fill='#66666A' />
      <path d={GIYU_RAYS} stroke='#f3e6e2' strokeWidth='.5' />
      <path d={GIYU_TEAR_FULL} fill='#f7f4ee' />
    </svg>
  );
}

export function ShinobuTsuba({ size, className }: { size: number; className?: string }) {
  const { cx, cy, rx, ry } = SHINOBU_RING;
  return (
    <svg className={className} width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <path d={SHINOBU_WINGS_LEFT} fill='#80C8D5' stroke='#D99A43' strokeWidth='.8' />
      <path d={SHINOBU_WINGS_RIGHT} fill='#80C8D5' stroke='#D99A43' strokeWidth='.8' />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill='#D99A43' />
      <path d={SHINOBU_TEAR_FULL} fill='#f7f4ee' />
    </svg>
  );
}

export function BothTsuba({ size, className }: { size: number; className?: string }) {
  const { cx, cy, rx, ry } = BOTH_RING;
  return (
    <svg className={className} width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <path d={GIYU_OUTER} fill='#8B3947' />
      <path d={GIYU_INNER} fill='#292D38' />
      <path d={BOTH_WINGS_LEFT} fill='#80C8D5' stroke='#D99A43' strokeWidth='.5' />
      <path d={BOTH_WINGS_RIGHT} fill='#80C8D5' stroke='#D99A43' strokeWidth='.5' />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill='#D99A43' />
      <path d={BOTH_TEAR} fill='#f7f4ee' />
    </svg>
  );
}
