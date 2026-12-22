import { memo } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Butterfly } from '@/Home/components/hero/motifs';
import { DROP, ENTRIES, seeded, useFlyIn } from '@/Home/heroShared';

/* 畫布座標 1280×728，以 slice 方式填滿 Hero；P 是兩股流體交會的點 */
const P = { x: 800, y: 372 };
const N = 11;

/** 藍色水流：從左側湧入，在交會點往上捲 */
const BLUE = Array.from({ length: N }, (_, i) => {
  const k = i - (N - 1) / 2;
  return `M-60 ${468 + i * 22} C${250 + k * 6} ${372 + i * 30} ${540 - k * 8} ${650 - i * 16} ${P.x - 34} ${P.y + k * 7} C${P.x + 40} ${P.y - 70 - k * 6} ${P.x + 150} ${P.y - 30 + k * 4} ${P.x + 128 + k * 3} ${P.y + 60 + k * 6}`;
});
/** 粉紫色流線：從右上湧入，在交會點往下捲，和藍色交纏 */
const PINK = Array.from({ length: N }, (_, i) => {
  const k = i - (N - 1) / 2;
  return `M1340 ${84 + i * 20} C${1080 + k * 6} ${130 + i * 26} ${990 - k * 6} ${520 - i * 14} ${P.x + 34} ${P.y + k * 7} C${P.x - 40} ${P.y + 70 + k * 6} ${P.x - 150} ${P.y + 30 - k * 4} ${P.x - 128 - k * 3} ${P.y - 60 - k * 6}`;
});

const rnd = seeded(7);
const PARTICLES = Array.from({ length: 52 }, (_, i) => {
  const a = rnd() * Math.PI * 2;
  const d = 40 + Math.pow(rnd(), 0.7) * 300;
  return {
    cx: P.x + Math.cos(a) * d * 1.3,
    cy: P.y + Math.sin(a) * d * 0.75,
    r: 1.2 + rnd() * 2.6,
    fill: ['#ffffff', '#8fbaf0', '#f0aebf', '#c6b0f2'][i % 4],
    op: 0.5 + rnd() * 0.5,
  };
});
const particleFrom = (i: number) => ({
  x: P.x - PARTICLES[i].cx,
  y: P.y - PARTICLES[i].cy,
  s: 0.3,
});
const particleDelay = (i: number) => 2350 + i * 14;

/**
 * C. Fluid Exhibition：完全不用人物圖。
 * 義勇是從左側湧入、筆直有力的藍色水流；忍是從右上飄入、帶粉紫的蝶翼色流線。
 * 一滴水落在交會點激起水紋，粒子散開，蝴蝶在水紋上方出現。
 */
function HeroFluid() {
  const particlesRef = useFlyIn<SVGGElement>('circle', {
    from: particleFrom,
    delay: particleDelay,
    duration: 1800,
  });

  return (
    <section className='hx-hero hx-c' aria-label='義忍圖鑑'>
      <svg
        className='hx-abs inset-0 size-full'
        viewBox='0 0 1280 728'
        preserveAspectRatio='xMidYMid slice'
        aria-hidden='true'
      >
        <defs>
          <filter id='hx-c-blur' x='-50%' y='-50%' width='200%' height='200%'>
            <feGaussianBlur stdDeviation='60' />
          </filter>
          <linearGradient
            id='hx-c-blue'
            gradientUnits='userSpaceOnUse'
            x1='0'
            y1='0'
            x2='980'
            y2='0'
          >
            <stop offset='0' stopColor='#2f6690' />
            <stop offset='.55' stopColor='#5f97d6' />
            <stop offset='1' stopColor='#bcd9f5' />
          </linearGradient>
          <linearGradient
            id='hx-c-pink'
            gradientUnits='userSpaceOnUse'
            x1='1280'
            y1='0'
            x2='640'
            y2='0'
          >
            <stop offset='0' stopColor='#8a6fd8' />
            <stop offset='.5' stopColor='#c98ad0' />
            <stop offset='1' stopColor='#f6c3d6' />
          </linearGradient>
          <radialGradient id='hx-c-dropfill' cx='.35' cy='.3' r='.8'>
            <stop offset='0' stopColor='#ffffff' />
            <stop offset='1' stopColor='#8fbaf0' />
          </radialGradient>
        </defs>

        {/* 色塊光暈 */}
        <g filter='url(#hx-c-blur)'>
          <circle className='hx-c-blob' cx='280' cy='540' r='300' fill='#9cc3ee' opacity='.55' />
          <circle
            className='hx-c-blob'
            cx='1010'
            cy='200'
            r='280'
            fill='#c9b3f3'
            opacity='.55'
            style={{ animationDelay: '.3s' }}
          />
          <circle
            className='hx-c-blob'
            cx='980'
            cy='610'
            r='210'
            fill='#f4c1d4'
            opacity='.5'
            style={{ animationDelay: '.6s' }}
          />
          <circle
            className='hx-c-blob'
            cx={P.x}
            cy={P.y}
            r='150'
            fill='#ffffff'
            opacity='.9'
            style={{ animationDelay: '2.2s' }}
          />
        </g>

        {/* 兩股流線 */}
        <g fill='none' strokeLinecap='round'>
          {BLUE.map((d, i) => (
            <path
              key={`b${i}`}
              className='hx-draw'
              pathLength={1}
              d={d}
              stroke='url(#hx-c-blue)'
              strokeWidth={1 + (i % 3) * 0.9}
              opacity={0.35 + (i % 4) * 0.15}
              style={{ animationDuration: '2.4s', animationDelay: `${0.2 + i * 0.06}s` }}
            />
          ))}
          {PINK.map((d, i) => (
            <path
              key={`p${i}`}
              className='hx-draw'
              pathLength={1}
              d={d}
              stroke='url(#hx-c-pink)'
              strokeWidth={1 + ((i + 1) % 3) * 0.9}
              opacity={0.35 + ((i + 2) % 4) * 0.15}
              style={{ animationDuration: '2.4s', animationDelay: `${0.5 + i * 0.06}s` }}
            />
          ))}
        </g>

        {/* 水滴落下、激起水紋 */}
        <path
          className='hx-c-drop'
          d={DROP}
          transform={`translate(${P.x} ${P.y + 40}) scale(2.4)`}
          fill='url(#hx-c-dropfill)'
        />
        <g fill='none'>
          {[0, 1, 2, 3].map((i) => (
            <ellipse
              key={i}
              className='hx-ripple'
              cx={P.x}
              cy={P.y + 62}
              rx={70 + i * 52}
              ry={14 + i * 11}
              stroke={i % 2 ? '#c6b0f2' : '#ffffff'}
              strokeWidth={1.4}
              opacity={0.95 - i * 0.18}
              style={{ animationDelay: `${2.4 + i * 0.22}s` }}
            />
          ))}
        </g>

        <g ref={particlesRef}>
          {PARTICLES.map((p, i) => (
            <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.fill} opacity={p.op} />
          ))}
        </g>
      </svg>

      {/* 交會點上的蝴蝶 */}
      <div
        className='hx-abs [animation:hx-pop_1.2s_cubic-bezier(.2,1.4,.4,1)_3s_both]'
        style={{
          left: `calc(50% + ${((P.x - 640) / 1280) * 100}cqw - 62px)`,
          top: `calc(50% + ${((P.y - 364) / 728) * 100}cqh - 74px)`,
        }}
      >
        <Butterfly
          size={124}
          colors={['#b9a6f0', '#f3b6c9']}
          flaps={3}
          delay={3.2}
          className='drop-shadow-[0_10px_24px_rgba(90,73,176,.35)]'
        />
      </div>

      {/* 標題與入口 */}
      <div className='hx-c-title'>
        <h1>義忍圖鑑</h1>
        <p>冨岡義勇 × 胡蝶忍　周邊收藏典藏</p>
      </div>
      <nav className='hx-c-entries' aria-label='收藏圖鑑入口'>
        <Link to={ENTRIES.giyu.to} className='hx-c-pill' style={{ animationDelay: '3.8s' }}>
          <i className='hx-c-dot bg-[#3d7ca8]' aria-hidden='true' />
          {ENTRIES.giyu.label}
        </Link>
        <Link to={ENTRIES.both.to} className='hx-c-pill' style={{ animationDelay: '3.95s' }}>
          <i className='hx-c-dot bg-[linear-gradient(90deg,#3d7ca8,#b08ad8)]' aria-hidden='true' />
          {ENTRIES.both.label}
        </Link>
        <Link to={ENTRIES.shinobu.to} className='hx-c-pill' style={{ animationDelay: '4.1s' }}>
          <i className='hx-c-dot bg-[#b08ad8]' aria-hidden='true' />
          {ENTRIES.shinobu.label}
        </Link>
        <Link
          to={ENTRIES.all.to}
          className='hx-c-pill is-primary'
          style={{ animationDelay: '4.3s' }}
        >
          {ENTRIES.all.label}
          <ArrowRight size={15} strokeWidth={1.6} aria-hidden='true' />
        </Link>
      </nav>

      {/* 展覽牆的作品標籤 */}
      <div className='hx-c-label bottom-[7cqh] left-[7cqw]' style={{ animationDelay: '4.2s' }}>
        <i className='bg-[#2f6690]' />
        <strong className='text-giyu-ink'>冨岡義勇</strong>
        <span>水柱｜水之呼吸</span>
      </div>
      <div className='hx-c-label right-[6cqw] top-[9cqh]' style={{ animationDelay: '4.4s' }}>
        <span>蟲柱｜蟲之呼吸</span>
        <strong className='text-shinobu-ink'>胡蝶忍</strong>
        <i className='bg-[#8a6fd8]' />
      </div>
    </section>
  );
}

export default memo(HeroFluid);
