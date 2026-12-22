import { memo, useEffect, useId, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import {
  GIYU_BANDS,
  GIYU_INNER,
  GIYU_MIDS,
  GIYU_OUTER,
  GIYU_RAYS,
  GIYU_TEAR_FULL,
  SHINOBU_RING,
  SHINOBU_TEAR_FULL,
  SHINOBU_WINGS_LEFT,
  SHINOBU_WINGS_RIGHT,
} from '@/Items/tsubaPaths';
import {
  CHAR_CUTOUT,
  CONTACT_MAILTO,
  DROP,
  ENTRIES,
  seeded,
  useHeroLayout,
} from '../../heroShared';
import './hero.css';
import './glassHero.css';

/* 字的度量：font-size 300、基線 y=228 */
const FONT_SIZE = 300;
const BASELINE = 228;
const TRACK = 6;
const FONT = `800 ${FONT_SIZE}px "Geist Variable"`;

/** 字型載入前先用估計的字寬，載入後用 canvas 量真正的字寬，讓每個字母能單獨做動畫 */
function useLetterX(word: string) {
  const estimate = (w: string) => {
    let x = 0;
    return w.split('').map((ch) => {
      const at = x;
      x += (ch === 'I' ? 0.3 : 0.7) * FONT_SIZE + TRACK;
      return { ch, x: at, w: (ch === 'I' ? 0.3 : 0.7) * FONT_SIZE };
    });
  };
  const [letters, setLetters] = useState(() => estimate(word));
  useEffect(() => {
    let alive = true;
    void document.fonts.load(FONT).then(() => {
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx || !alive) return;
      ctx.font = FONT;
      let x = 0;
      setLetters(
        word.split('').map((ch) => {
          const w = ctx.measureText(ch).width;
          const at = x;
          x += w + TRACK;
          return { ch, x: at, w };
        }),
      );
    });
    return () => {
      alive = false;
    };
  }, [word]);
  const last = letters[letters.length - 1];
  return { letters, width: last.x + last.w };
}

/*
 * Geist 的 H 橫槓、G 轉角是和其他筆畫重疊的獨立輪廓，stroke 會把重疊處也描出來。
 * H 描出來的是橫槓兩端伸進直筆的燕尾缺口，看起來像橫穿 H 的緞帶，刻意保留並把燕尾塗成半透明白；
 * G 轉角那一條是細碎的瑕疵，用 mask 把那一小塊的描邊遮掉。
 * 座標是字形座標（1000 = 1 em、基線 y=0，用 canvas 以 1000px 量出），換字型或字重時要重量。
 */
const H_RIBBON_TAILS = [
  [
    [165, -430],
    [242, -430],
    [242, -385],
  ],
  [
    [165, -287],
    [242, -287],
    [242, -339],
  ],
  [
    [556, -430],
    [482, -430],
    [482, -385],
  ],
  [
    [556, -287],
    [482, -287],
    [482, -339],
  ],
];
const G_SLIVER = [
  [588, -153],
  [616, -153],
  [615, -138],
  [612, -125],
  [608, -113],
  [603, -103],
  [598, -94],
  [594, -86],
  [588, -86],
];
const glyphPoints = (points: number[][], x: number) =>
  points
    .map(([px, py]) => `${x + (px * FONT_SIZE) / 1000},${BASELINE + (py * FONT_SIZE) / 1000}`)
    .join(' ');

type WordProps = {
  word: string;
  /** 人物圖在字裡的位置與高度（字的座標） */
  image: { href: string; ratio: number; x: number; y: number; h: number };
  gradient: [string, string, string];
  delay: number;
  className: string;
};

/* 忍的鱗粉：從蝶翼範圍（viewBox 34×37 的下半部）出發，錯開起始時間與速度 */
const dustRand = seeded(17);
const DUST = Array.from({ length: 14 }, () => ({
  cx: 7 + dustRand() * 20,
  cy: 18 + dustRand() * 14,
  r: 0.25 + dustRand() * 0.35,
  delay: 2.6 + dustRand() * 5,
  dur: 4 + dustRand() * 3,
}));

/*
 * 人物圖在字的 viewBox 裡的位置：讓臉落在字母 I 的直筆畫內
 * （GIYU 的 I 中心約 x=278、SHINOBU 約 x=484，字高範圍 y=12～228）。
 * 去背圖裡臉的中心：義勇約 (180, 160)、忍約 (218, 200)，換照片時依此重新換算。
 * 兩張的縮放比例（h ÷ 去背圖高）分別是 0.95、0.8，讓兩人的臉在字母裡差不多大。
 */
const GIYU_IMAGE = {
  href: CHAR_CUTOUT.giyu.src,
  ratio: CHAR_CUTOUT.giyu.ratio,
  x: 107,
  y: -42,
  h: 380,
};
const SHINOBU_IMAGE = {
  href: CHAR_CUTOUT.shinobu.src,
  ratio: CHAR_CUTOUT.shinobu.ratio,
  x: 310,
  y: -42,
  h: 416,
};
const GIYU_GRADIENT: [string, string, string] = ['#1d2f57', '#2f6690', '#6aa0d8'];
const SHINOBU_GRADIENT: [string, string, string] = ['#5a49b0', '#a77fd6', '#f0aebf'];

/*
 * 義勇刀鍔左下方的三顆靜止水滴。手機與平板的刀鍔改用 cqw 定大小，水滴照桌機時相對刀鍔的比例換算
 * （手機刀鍔在 left 46cqw、top 40px+14cqw、邊長 34cqw；平板在 left 48cqw、top 32px+9cqw、邊長 36cqw，
 * 平板的水滴稍微往右收，不碰到左邊的入口按鈕）
 */
const DROPS_WIDE = [
  { left: '63.4cqw', top: '30cqh', s: 1.4, d: 1.25 },
  { left: '61.6cqw', top: '36cqh', s: 0.9, d: 1.33 },
  { left: '64.6cqw', top: '39cqh', s: 0.7, d: 1.41 },
];
const DROPS_NARROW = [
  { left: '40.9cqw', top: 'calc(40px + 37cqw)', s: 1.2, d: 1.25 },
  { left: '37.8cqw', top: 'calc(40px + 43cqw)', s: 0.8, d: 1.33 },
  { left: '43.1cqw', top: 'calc(40px + 46cqw)', s: 0.6, d: 1.41 },
];
const DROPS_TABLET = [
  { left: '43.5cqw', top: 'calc(32px + 33cqw)', s: 1.5, d: 1.25 },
  { left: '41cqw', top: 'calc(32px + 39.5cqw)', s: 0.95, d: 1.33 },
  { left: '45.5cqw', top: 'calc(32px + 42.5cqw)', s: 0.75, d: 1.41 },
];
const DROPS = { wide: DROPS_WIDE, narrow: DROPS_NARROW, tablet: DROPS_TABLET };

/**
 * 一個大字：每個字母各自一組，底色是角色的漸層，人物圖只透過字母的形狀露出來。
 * 進場時每個字母從自己的基線下方升上來（svg 的 overflow: hidden 當作裁切框），字母之間只錯開一點。
 */
function KineticWord({ word, image, gradient, delay, className }: WordProps) {
  const uid = useId();
  const { letters, width } = useLetterX(word);
  const height = BASELINE + 20;

  return (
    <svg
      className={`hero-d-word ${className}`}
      viewBox={`-10 0 ${width + 20} ${height}`}
      aria-hidden='true'
    >
      <defs>
        <linearGradient id={`${uid}g`} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor={gradient[0]} />
          <stop offset='.55' stopColor={gradient[1]} />
          <stop offset='1' stopColor={gradient[2]} />
        </linearGradient>
        {letters.map((l, i) => (
          <clipPath key={i} id={`${uid}c${i}`}>
            <text
              x={l.x}
              y={BASELINE}
              fontSize={FONT_SIZE}
              fontWeight={800}
              fontFamily='Geist Variable'
            >
              {l.ch}
            </text>
          </clipPath>
        ))}
        {letters.map(
          (l, i) =>
            l.ch === 'G' && (
              <mask
                key={i}
                id={`${uid}m${i}`}
                maskUnits='userSpaceOnUse'
                x={l.x - 20}
                y='0'
                width={l.w + 40}
                height={height}
              >
                <rect x={l.x - 20} y='0' width={l.w + 40} height={height} fill='#fff' />
                <polygon points={glyphPoints(G_SLIVER, l.x)} fill='#000' />
              </mask>
            ),
        )}
      </defs>
      {letters.map((l, i) => (
        <g key={i} className='hero-d-letter' style={{ animationDelay: `${delay + i * 0.06}s` }}>
          <g clipPath={`url(#${uid}c${i})`}>
            <rect x={l.x - 20} y='0' width={l.w + 40} height={height} fill={`url(#${uid}g)`} />
            <image
              href={image.href}
              x={image.x}
              y={image.y}
              height={image.h}
              width={image.h * image.ratio}
              opacity='.62'
              style={{ mixBlendMode: 'luminosity' }}
            />
          </g>
          <text
            x={l.x}
            y={BASELINE}
            fontSize={FONT_SIZE}
            fontWeight={800}
            fontFamily='Geist Variable'
            fill='none'
            stroke='#fff'
            strokeOpacity='.7'
            strokeWidth='1.5'
            mask={l.ch === 'G' ? `url(#${uid}m${i})` : undefined}
          >
            {l.ch}
          </text>
          {l.ch === 'H' &&
            H_RIBBON_TAILS.map((tail, k) => (
              <polygon key={k} points={glyphPoints(tail, l.x)} fill='#fff' fillOpacity='.38' />
            ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * D. Kinetic Typography：GIYU 與 SHINOBU 兩個大字就是主視覺，左上、右下對角錯開。
 * 人物圖只從字母裡透出來；六角形（義勇刀鍔外框）、水滴、蝶翼（忍刀鍔）等幾何形在字之間定位。
 */
function GlassHero() {
  const drops = DROPS[useHeroLayout()];

  return (
    <section className='hero-root hero-d' aria-label='義忍圖鑑'>
      <h2 className='sr-only'>GIYU × SHINOBU</h2>
      <KineticWord
        word='GIYU'
        image={GIYU_IMAGE}
        gradient={GIYU_GRADIENT}
        delay={0.1}
        className='hero-d-w-giyu left-[3cqw] top-[3cqh] w-[57cqw] max-md:left-[4cqw] max-md:top-[20px] max-md:h-[15.6cqw] max-md:w-auto'
      />
      <KineticWord
        word='SHINOBU'
        image={SHINOBU_IMAGE}
        gradient={SHINOBU_GRADIENT}
        delay={0.4}
        className='hero-d-w-shinobu right-[3cqw] bottom-[2cqh] w-[63cqw] max-md:right-[4cqw] max-md:bottom-[190px] max-md:h-[15.6cqw] max-md:w-auto'
      />

      {/* 對角之間的細線與刻度 */}
      <div className='hero-d-rule hero-d-rule-h left-0 right-0 top-[47cqh] bg-[#5a49b0]/25 max-md:top-[calc(64px+48cqw)]' />
      <div
        className='hero-d-rule hero-d-rule-v left-[62cqw] top-[6cqh] h-[38cqh]! w-px bg-[#5a49b0]/20 max-md:hidden'
        style={{ animationDuration: '1.1s', animationDelay: '.2s' }}
      />

      {/* 義勇的幾何：六角外框＋水滴 */}
      <svg
        className='hero-d-tsuba-g hero-abs left-[66cqw] top-[7cqh] h-[34cqh] w-[34cqh] hero-d-spin max-md:left-[46cqw] max-md:top-[calc(40px+14cqw)] max-md:size-[34cqw]'
        viewBox='0 0 24 24'
        style={{ animationDelay: '.7s' }}
        aria-hidden='true'
      >
        {/* 進場結束後整個刀鍔緩慢上下浮動；外圈虛線環另外自轉 */}
        <g className='hero-d-float'>
          {/* 外圈 6 段帶子：內外細條用不同深淺的藍，做出旋轉交疊的層次 */}
          {GIYU_BANDS.map(([outer, inner], i) => (
            <g key={i}>
              <path d={outer} fill='rgb(106 160 216 / .16)' />
              <path d={inner} fill='rgb(47 102 144 / .22)' />
            </g>
          ))}
          <path d={GIYU_MIDS} fill='none' stroke='#2f6690' strokeWidth='.07' strokeOpacity='.6' />
          <path d={GIYU_RAYS} fill='none' stroke='#2f6690' strokeWidth='.14' />
          <path d={GIYU_OUTER} fill='none' stroke='#2f6690' strokeWidth='.18' />
          <path d={GIYU_INNER} fill='rgb(255 255 255 / .45)' stroke='#8b3947' strokeWidth='.14' />
          <path
            d={GIYU_TEAR_FULL}
            fill='rgb(106 160 216 / .35)'
            stroke='#2f6690'
            strokeWidth='.08'
          />
        </g>
        <circle
          className='hero-d-orbit'
          cx='12'
          cy='12'
          r='11.4'
          fill='none'
          stroke='#2f6690'
          strokeWidth='.05'
          strokeDasharray='.4 .6'
        />
      </svg>
      {/* 刀鍔下方週期性滴落的水滴與落點漣漪 */}
      <svg
        className='hero-d-drip-box hero-abs left-[62.2cqw] top-[24cqh] h-[22cqh] w-[4cqw] overflow-visible max-md:left-[39cqw] max-md:top-[calc(40px+31cqw)] max-md:h-[22cqw] max-md:w-[7cqw]'
        viewBox='0 0 40 120'
        aria-hidden='true'
      >
        <path className='hero-d-drip' d={DROP} transform='translate(20 14)' fill='#6aa0d8' />
        <ellipse
          className='hero-d-ripple'
          cx='20'
          cy='112'
          rx='18'
          ry='4'
          fill='none'
          stroke='#6aa0d8'
          strokeWidth='1'
        />
      </svg>
      {drops.map((p, i) => (
        <svg
          key={i}
          className='hero-abs [animation:hero-sink_.8s_cubic-bezier(.22,1,.36,1)_both]'
          style={{ left: p.left, top: p.top, animationDelay: `${p.d}s` }}
          width={14 * p.s}
          height={20 * p.s}
          viewBox='-6 -10 12 18'
          aria-hidden='true'
        >
          <path d={DROP} fill='#6aa0d8' opacity='.8' />
        </svg>
      ))}
      <p
        className='hero-d-cn hero-d-cn-g left-[89cqw] top-[9cqh] text-[2.4cqw] tracking-[.16em] text-giyu-ink [writing-mode:vertical-rl] max-md:left-[89cqw] max-md:top-[20px] max-md:text-[18px]'
        style={{ animationDelay: '.9s' }}
      >
        冨岡義勇
      </p>
      <p
        className='hero-d-cn hero-d-cn-gsub left-[86.4cqw] top-[10cqh] text-[max(12px,.9cqw)] font-normal tracking-[.3em] text-[#8b3947] [writing-mode:vertical-rl] max-md:left-[83cqw] max-md:top-[22px] max-md:tracking-[.2em]'
        style={{ animationDelay: '1s' }}
      >
        水柱｜水之呼吸
      </p>

      {/* 忍的幾何：蝶翼 */}
      <svg
        className='hero-d-tsuba-s hero-abs left-[34cqw] top-[49cqh] h-[26cqh] w-[26cqh] hero-d-spin max-md:top-auto max-md:left-[8cqw] max-md:bottom-[calc(190px+17cqw)] max-md:size-[34cqw]'
        viewBox='0 0 24 24'
        style={{ animationDelay: '.95s' }}
        aria-hidden='true'
      >
        {/* 和義勇的刀鍔錯開相位浮動，兩邊不會同步上下 */}
        <g className='hero-d-float' style={{ animationDelay: '4.2s' }}>
          {/* 翅膀（含內層與翅脈）往中心收合再張開，中央橢圓環不動 */}
          <g className='hero-d-flap'>
            <path
              d={SHINOBU_WINGS_LEFT}
              fill='rgb(255 255 255 / .5)'
              stroke='#a77fd6'
              strokeWidth='.16'
            />
            <path
              d={SHINOBU_WINGS_RIGHT}
              fill='rgb(240 174 191 / .35)'
              stroke='#a77fd6'
              strokeWidth='.16'
            />
            {/* 翅膀內層：同一組翅膀往中心縮小，疊出兩層翅面；再加四條翅脈 */}
            <g transform='translate(12 12) scale(.62) translate(-12 -12)'>
              <path
                d={SHINOBU_WINGS_LEFT}
                fill='rgb(167 127 214 / .14)'
                stroke='#a77fd6'
                strokeWidth='.18'
                strokeOpacity='.7'
              />
              <path
                d={SHINOBU_WINGS_RIGHT}
                fill='rgb(240 174 191 / .3)'
                stroke='#a77fd6'
                strokeWidth='.18'
                strokeOpacity='.7'
              />
            </g>
            <path
              d='M12 12L4.6 4.6M12 12L19.4 4.6M12 12L4.6 19.4M12 12L19.4 19.4'
              stroke='#a77fd6'
              strokeWidth='.07'
              strokeOpacity='.6'
            />
          </g>
          {/* 中央橢圓環蓋住翅膀交叉處，環裡是水滴孔（官方刀鍔結構） */}
          <ellipse
            cx={SHINOBU_RING.cx}
            cy={SHINOBU_RING.cy}
            rx={SHINOBU_RING.rx}
            ry={SHINOBU_RING.ry}
            fill='rgb(255 255 255 / .75)'
            stroke='#5a49b0'
            strokeWidth='.16'
          />
          <path
            d={SHINOBU_TEAR_FULL}
            fill='rgb(240 174 191 / .6)'
            stroke='#a77fd6'
            strokeWidth='.08'
          />
        </g>
        {/* 手機與平板兩個刀鍔一樣大，忍這側也加上和義勇同款的外圈，兩邊份量才對等；桌機維持原本的配置 */}
        <circle
          className='hero-d-orbit hero-d-orbit-s md:hidden'
          cx='12'
          cy='12'
          r='11.4'
          fill='none'
          stroke='#a77fd6'
          strokeWidth='.05'
          strokeDasharray='.4 .6'
        />
      </svg>
      {/* 蝶翼周圍持續往上飄散的鱗粉，和義勇那側往下落的水滴對稱 */}
      <svg
        className='hero-d-dust-box hero-abs left-[calc(34cqw-4cqh)] top-[38cqh] h-[37cqh] w-[34cqh] overflow-visible max-md:top-auto max-md:left-[2.8cqw] max-md:bottom-[calc(190px+17cqw)] max-md:h-[48.4cqw] max-md:w-[44.5cqw]'
        viewBox='0 0 34 37'
        aria-hidden='true'
      >
        {DUST.map((d, i) => (
          <circle
            key={i}
            className={i % 2 ? 'hero-d-dust is-left' : 'hero-d-dust'}
            cx={d.cx}
            cy={d.cy}
            r={d.r}
            fill={i % 3 ? '#a77fd6' : '#f0aebf'}
            style={{ animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }}
          />
        ))}
      </svg>
      <p
        className='hero-d-cn hero-d-cn-s left-[48cqw] top-[56cqh] flex items-baseline gap-4 text-[2.4cqw] tracking-[.16em] text-shinobu-ink max-md:top-auto max-md:left-[50cqw] max-md:bottom-[calc(190px+28cqw)] max-md:flex-col max-md:items-start max-md:gap-1 max-md:text-[26px]'
        style={{ animationDelay: '1.2s' }}
      >
        胡蝶忍
        <span className='text-[max(12px,.9cqw)] font-normal tracking-[.3em] text-[#9b6aa8]'>
          蟲柱｜蟲之呼吸
        </span>
      </p>

      {/*
       * 照片是自己拍的周邊，但上面的角色圖仍是官方繪製。只寫版權表記會讓人誤以為這是官方網站，
       * 所以要明講本站非官方、照片來源與角色版權歸屬，並留下侵權撤除的管道
       */}
      <p className='hero-d-credit'>
        本站為非官方粉絲網站，圖片為站長自行拍攝的收藏周邊
        <br />
        角色版權 ©吾峠呼世晴／集英社・アニプレックス・ufotable
        <br />
        如有侵權疑慮，請
        <a href={CONTACT_MAILTO}>來信告知</a>
        ，將立即移除
      </p>

      {/* 品牌與入口 */}
      <div className='hero-d-brand'>
        <h1>義忍圖鑑</h1>
        <p>冨岡義勇 × 胡蝶忍　周邊收藏典藏</p>
        <nav className='hero-d-entries' aria-label='收藏圖鑑入口'>
          {[
            { key: 'GIYU', ...ENTRIES.giyu, color: 'text-giyu-ink' },
            { key: 'BOTH', ...ENTRIES.both, color: 'text-both-ink' },
            { key: 'SHINOBU', ...ENTRIES.shinobu, color: 'text-shinobu-ink' },
          ].map((e, i) => (
            <Link
              key={e.key}
              to={e.to}
              className='hero-d-entry'
              style={{ animationDelay: `${1 + i * 0.08}s` }}
            >
              <b className={e.color}>{e.key}</b>
              {e.label}
              <ArrowRight className='hero-arrow' size={14} strokeWidth={1.6} aria-hidden='true' />
            </Link>
          ))}
          <Link
            to={ENTRIES.all.to}
            className='hero-d-entry is-primary'
            style={{ animationDelay: '1.3s' }}
          >
            {ENTRIES.all.label}
            <ArrowRight className='hero-arrow' size={14} strokeWidth={1.6} aria-hidden='true' />
          </Link>
        </nav>
      </div>
    </section>
  );
}

export default memo(GlassHero);
