import { memo } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { BothTsuba, Butterfly, GiyuTsuba, Seigaiha, ShinobuTsuba, Wisteria } from './motifs';
import {
  CHAR_PHOTO,
  CONTACT_MAILTO,
  DROP,
  ENTRIES,
  PETAL,
  scalePath,
  seeded,
  useFlyIn,
  useNarrow,
} from './shared';

/*
 * 兩個裁切形狀（objectBoundingBox 座標）：
 * 義勇是上緣一刀斜切、兩側像水流的形狀；忍是帶缺口的蝶翼形。
 */
const CLIP_GIYU =
  'M0.12 0.1 L0.93 0 C0.99 0.22 0.91 0.44 0.97 0.62 C1.02 0.8 0.87 0.98 0.62 0.995 C0.4 1.01 0.18 0.96 0.08 0.83 C-0.01 0.7 0.06 0.52 0.03 0.36 C0.01 0.24 0.05 0.15 0.12 0.1Z';
const CLIP_SHINOBU =
  'M0.05 0.55 C0 0.3 0.12 0.04 0.38 0.02 C0.62 0 0.86 0.08 0.97 0.3 C1.03 0.45 0.92 0.6 0.8 0.66 C0.9 0.78 0.86 0.96 0.66 0.99 C0.45 1.02 0.28 0.92 0.2 0.82 C0.1 0.74 0.07 0.65 0.05 0.55Z';

/*
 * 桌機（1280×728）與手機（直式）的構圖不同，臉的位置、花瓣與水滴的落點、交錯線都各有一組。
 * 座標單位都是 cqw／cqh。
 */
type Box = { x0: number; x1: number; y0: number; y1: number };
type Range = { x: [number, number]; y: [number, number] };

/** 散在兩個形狀周圍的花瓣（進場時飛入），落點避開兩人的臉 */
function makePetals(faces: Box[], shinobuSide: Range, giyuSide: Range) {
  const rnd = seeded(42);
  const onFace = (left: number, top: number) =>
    faces.some((f) => left > f.x0 - 1.5 && left < f.x1 && top > f.y0 - 2 && top < f.y1);
  return Array.from({ length: 16 }, (_, i) => {
    const area = i < 11 ? shinobuSide : giyuSide;
    const pick = (): { left: number; top: number } => {
      const spot = {
        left: area.x[0] + rnd() * (area.x[1] - area.x[0]),
        top: area.y[0] + rnd() * (area.y[1] - area.y[0]),
      };
      return onFace(spot.left, spot.top) ? pick() : spot;
    };
    const { left, top } = pick();
    return {
      left,
      top,
      rot: rnd() * 360,
      size: 10 + rnd() * 10,
      color: ['#e8b7cc', '#cdb8f0', '#f3d2de', '#b9a2e6'][i % 4],
    };
  });
}

/*
 * 持續飄落的紫藤花瓣：從兩叢紫藤底下落下，x 範圍避開兩人的臉。
 * 進場（約 2.5 秒）後才開始，每片的週期與起始時間錯開，看起來不會成群一起掉。
 */
function makeFalling(corner: Range, mid: Range) {
  const fall = seeded(77);
  return Array.from({ length: 16 }, (_, i) => {
    const area = i % 2 === 0 ? corner : mid;
    return {
      left: area.x[0] + fall() * (area.x[1] - area.x[0]),
      top: area.y[0] + fall() * (area.y[1] - area.y[0]),
      size: 7 + fall() * 5,
      duration: 9 + fall() * 7,
      delay: 2.5 + fall() * 9,
      drift: i % 4 < 2 ? 'hx-fall-r' : 'hx-fall-l',
      color: ['#cdb8f0', '#b9a2e6', '#e3d6f8', '#a58fe6'][i % 4],
    };
  });
}

/*
 * 交錯的線（以 0～100 寫，畫在 vb 大小的 viewBox 上）：水線從左下穿過義勇，紫線從右上穿過忍，
 * 在 meet 交會，交會點蓋上共同刀鍔。桌機的水線橫穿義勇腰帶的高度（約 y 56），紫線離開刀鍔後往正下方走，
 * 兩條線都從公仔上方或旁邊經過。線條和刀鍔都疊在照片上面，所以要繞開照片裡的臉，
 * 包括大立牌和前面的 Q 版公仔：桌機公仔在 (30.5, 73.6)、(63.7, 83.4)，
 * 手機在 (49.4, 38.9)、(83.1, 69.8)（以 390 寬量）。手機版義勇公仔剛好坐在兩個形狀交疊處，
 * 所以 meet 移到它左下方、落在忍形狀的左緣上。換照片或改 object-position 後要重新檢查。
 */
const LAYOUT = {
  wide: {
    vb: [1280, 728],
    dash: 'M2 18 L46 32',
    water: 'M0 74 C7 64 13 56 25 55.6 S36 61 41.4 60 S58 80 80 72 S94 66 100 70',
    wing: 'M86 0 C80 14 74 34 66 46 S48 57 41.4 60 S38 82 36 100',
    petals: makePetals(
      [
        { x0: 25, x1: 39, y0: 10, y1: 36 },
        { x0: 46, x1: 58, y0: 27, y1: 49 },
      ],
      { x: [46, 80], y: [8, 92] },
      { x: [6, 36], y: [8, 92] },
    ),
    falling: makeFalling({ x: [1, 17], y: [10, 32] }, { x: [61.5, 76.5], y: [6, 18] }),
    drops: [
      { left: 5.2, top: 64, size: 16 },
      { left: 7.4, top: 72, size: 10 },
      { left: 3.6, top: 80, size: 12 },
      { left: 22, top: 94, size: 9 },
    ],
  },
  narrow: {
    vb: [390, 784],
    dash: 'M0 24 L36 36',
    water: 'M0 60 C8 53 14 64 22 57 S34 44 40 47 C48 51 52 64 62 64 S88 60 100 61',
    wing: 'M100 38 C90 36 78 34 68 40 S50 48 40 47 S30 66 8 100',
    petals: makePetals(
      [
        { x0: 23, x1: 55, y0: 5, y1: 23 },
        { x0: 52, x1: 73, y0: 46, y1: 58 },
      ],
      { x: [46, 95], y: [30, 86] },
      { x: [2, 40], y: [10, 58] },
    ),
    falling: makeFalling({ x: [1, 9], y: [8, 24] }, { x: [73, 79], y: [4, 12] }),
    drops: [
      { left: 4, top: 53, size: 14 },
      { left: 7.5, top: 57.5, size: 9 },
      { left: 2.5, top: 60, size: 11 },
    ],
  },
};
/*
 * 紫藤只在兩處局部點綴，都在裁切形狀後面：左上角一叢（靠邊最長、往內變短），
 * 忍的名牌與右側標題之間一小叢（中間長、兩側短）。x 是各叢內 0～1 的水平位置。
 */
const cornerLength = (x: number) => 1 - x * 0.8;
const archLength = (x: number) => 0.35 + 0.65 * Math.sin(Math.PI * x);

const petalFrom = (i: number) => ({ x: (i % 2 ? 1 : -1) * 60, y: -260 - (i % 5) * 40, r: -160 });
const petalDelay = (i: number) => 2000 + i * 140;

const TAGS = [
  { ...ENTRIES.giyu, mark: <GiyuTsuba size={18} />, rot: -2.5 },
  { ...ENTRIES.both, mark: <BothTsuba size={18} />, rot: 1.5 },
  { ...ENTRIES.shinobu, mark: <ShinobuTsuba size={18} />, rot: -1 },
];

/* 浪頭：往前捲起的一道浪，最後一筆往內收成漩渦（座標以 435×597 的形狀框為準） */
const WAVE_CRESTS = [
  'M-20 520 C40 470 110 462 160 496 C190 517 180 552 152 548 C130 545 128 520 148 516',
  'M120 560 C190 500 280 492 335 530 C368 553 356 592 326 586 C302 581 300 553 322 549',
  'M280 600 C330 548 400 540 450 568',
];

/** 義勇形狀的底紋：上段是平穩的水流線，往下越來越密，底部捲起浪頭（進場時從左側捲進來） */
function GiyuWaves() {
  return (
    <svg
      className='absolute inset-0 size-full'
      viewBox='0 0 435 597'
      preserveAspectRatio='xMidYMax slice'
      aria-hidden='true'
    >
      <defs>
        <pattern id='hx-b-flow' width='96' height='26' patternUnits='userSpaceOnUse'>
          <path
            d='M0 9C16 3 32 3 48 9S80 15 96 9M-48 22C-32 16 -16 16 0 22S32 28 48 22S80 16 96 22'
            fill='none'
            stroke='#fff'
            strokeWidth='1.1'
            strokeLinecap='round'
          />
        </pattern>
        <linearGradient id='hx-b-flow-fade' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#fff' stopOpacity='.15' />
          <stop offset='.7' stopColor='#fff' stopOpacity='.75' />
        </linearGradient>
        <mask id='hx-b-flow-mask'>
          <rect width='435' height='597' fill='url(#hx-b-flow-fade)' />
        </mask>
      </defs>
      <rect width='435' height='597' fill='url(#hx-b-flow)' mask='url(#hx-b-flow-mask)' />
      <g
        transform='translate(30 -110)'
        fill='rgb(255 255 255 / .42)'
        stroke='#fff'
        strokeWidth='2'
        strokeLinecap='round'
      >
        {WAVE_CRESTS.map((d, i) => (
          <g key={i} className='hx-b-crest-roll' style={{ animationDelay: `${1.3 + i * 0.28}s` }}>
            <path
              className='hx-b-crest'
              pathLength={1}
              d={d}
              opacity={0.9 - i * 0.15}
              style={{ animationDelay: `${1.3 + i * 0.28}s, ${2.3 + i * 0.28}s` }}
            />
          </g>
        ))}
      </g>
      <g
        transform='translate(30 -110)'
        fill='none'
        stroke='#2f6690'
        strokeWidth='1'
        opacity='.35'
        strokeLinecap='round'
        className='[animation:hx-fade_1s_ease_2.4s_both]'
      >
        <path d='M-10 540 C60 500 120 498 170 520' />
        <path d='M100 585 C180 540 260 536 330 560' />
      </g>
    </svg>
  );
}

/**
 * B. Organic Collage：兩人各被裁成一個有機形狀，錯位疊在一起，留白很多。
 * 水線（義勇）和紫色曲線（忍）從兩端穿過各自的形狀，在兩個形狀交疊處交會，交會點蓋上共同刀鍔。
 */
function HeroCollage() {
  const petalsRef = useFlyIn<HTMLDivElement>('.hx-b-petal', {
    from: petalFrom,
    delay: petalDelay,
    duration: 2600,
  });
  const layout = useNarrow() ? LAYOUT.narrow : LAYOUT.wide;
  const [vbW, vbH] = layout.vb;

  return (
    <section className='hx-hero hx-b' aria-label='義忍圖鑑'>
      <svg width='0' height='0' className='absolute' aria-hidden='true'>
        <defs>
          <clipPath id='hx-b-clip-g' clipPathUnits='objectBoundingBox'>
            <path d={CLIP_GIYU} />
          </clipPath>
          <clipPath id='hx-b-clip-s' clipPathUnits='objectBoundingBox'>
            <path d={CLIP_SHINOBU} />
          </clipPath>
        </defs>
      </svg>

      {/* 背景：青海波＋局部點綴、持續擺動的紫藤（沿用 Living Archive 的背景母題） */}
      <Seigaiha id='hx-b-sg' color='rgba(90,140,180,.16)' />
      <Wisteria
        className='hx-b-wis hx-b-wis-corner'
        width={260}
        height={330}
        count={13}
        seed={23}
        lengthAt={cornerLength}
        branch={false}
        sway
      />
      <Wisteria
        className='hx-b-wis hx-b-wis-mid'
        width={260}
        height={190}
        count={11}
        seed={31}
        lengthAt={archLength}
        branch={false}
        sway
      />

      {/* 拼貼用的色紙條 */}
      <div
        className='hx-b-strip left-[4cqw] top-[63cqh] h-[7cqh] w-[30cqw] -rotate-[8deg] bg-[#8b3947]/85 max-md:left-0 max-md:top-[51cqh] max-md:h-[3.6cqh] max-md:w-[26cqw]'
        style={{ animationDelay: '.5s' }}
      />

      {/* 義勇的斜直虛線：放在裁切形狀後面，只從形狀外露出來，不壓到人物 */}
      <svg
        className='hx-abs inset-0 size-full'
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio='none'
        aria-hidden='true'
      >
        <path
          className='[animation:hx-fade_1.2s_ease_1.2s_both]'
          d={scalePath(layout.dash, vbW, vbH)}
          fill='none'
          stroke='#8b3947'
          strokeWidth='1'
          strokeDasharray='6 8'
          opacity='.6'
        />
      </svg>

      {/* 義勇 */}
      {/* 底色與人物分兩層：只有底色在兩人交疊的一側淡出，人物保持完整 */}
      <div className='hx-b-shape-wrap hx-b-g'>
        <div className='hx-b-shape hx-b-bg' style={{ animationDelay: '.2s' }}>
          <GiyuWaves />
        </div>
        <div className='hx-b-shape' style={{ animationDelay: '.2s' }}>
          <img src={CHAR_PHOTO.giyu} alt='冨岡義勇的壓克力立牌（站長收藏實拍）' />
        </div>
      </div>
      {/* 忍 */}
      <div className='hx-b-shape-wrap hx-b-s'>
        <div className='hx-b-shape hx-b-bg' />
        <div className='hx-b-shape'>
          <img src={CHAR_PHOTO.shinobu} alt='胡蝶忍的壓克力立牌（站長收藏實拍）' />
        </div>
      </div>

      {/* 交錯的線：水線從左下穿過義勇，紫線從右上穿過忍，在交疊處交會 */}
      <svg
        className='hx-abs inset-0 size-full'
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio='none'
        aria-hidden='true'
      >
        <path
          className='hx-draw'
          pathLength={1}
          d={scalePath(layout.water, vbW, vbH)}
          fill='none'
          stroke='#3d7ca8'
          strokeWidth='2'
          style={{ animationDelay: '1.6s' }}
        />
        <path
          className='hx-draw'
          pathLength={1}
          d={scalePath(layout.wing, vbW, vbH)}
          fill='none'
          stroke='#9372c6'
          strokeWidth='1.3'
          style={{ animationDelay: '1.9s' }}
        />
      </svg>
      <BothTsuba
        size={44}
        className='hx-abs left-[39.7cqw] top-[56.4cqh] [animation:hx-stamp_.6s_cubic-bezier(.2,.8,.3,1)_3.4s_both] max-md:left-[calc(40cqw-22px)] max-md:top-[calc(47cqh-22px)]'
      />

      {/* 水滴（義勇）與花瓣（忍） */}
      {layout.drops.map((d, i) => (
        <svg
          key={i}
          className='hx-abs [animation:hx-sink_1s_ease_both]'
          style={{ left: `${d.left}cqw`, top: `${d.top}cqh`, animationDelay: `${1.8 + i * 0.2}s` }}
          width={d.size}
          height={d.size * 1.4}
          viewBox='-6 -10 12 18'
          aria-hidden='true'
        >
          <path d={DROP} fill='#6aa0c0' opacity='.75' />
        </svg>
      ))}
      <div ref={petalsRef} aria-hidden='true'>
        {layout.petals.map((p, i) => (
          <svg
            key={i}
            className='hx-b-petal hx-abs'
            style={{ left: `${p.left}cqw`, top: `${p.top}cqh`, rotate: `${p.rot}deg` }}
            width={p.size}
            height={p.size}
            viewBox='-7 -7 14 14'
          >
            <path d={PETAL} fill={p.color} opacity='.9' />
          </svg>
        ))}
      </div>

      {/* 持續飄落的紫藤花瓣 */}
      <div aria-hidden='true'>
        {layout.falling.map((p, i) => (
          <svg
            key={i}
            className={`hx-fall ${p.drift}`}
            style={{
              left: `${p.left}cqw`,
              top: `${p.top}cqh`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
            width={p.size}
            height={p.size}
            viewBox='-7 -7 14 14'
          >
            <path d={PETAL} fill={p.color} />
          </svg>
        ))}
      </div>

      {/* 忍的羽織色紙條：墊在名牌膠帶底下、疊在忍的形狀上，避開上方的紫藤 */}
      <div
        className='hx-b-strip left-[61cqw] top-[29cqh] h-[3.4cqh] w-[18cqw] -rotate-[3deg] bg-[linear-gradient(90deg,#f2b7c6,#c9b3ec_55%,#b7e2d2)] opacity-80 max-md:left-[52cqw] max-md:top-[79.5cqh] max-md:h-[2.4cqh] max-md:w-[40cqw]'
        style={{ animationDelay: '1.2s' }}
      />

      {/* 名牌膠帶 */}
      <div
        className='hx-b-tape left-[3.4cqw] top-[33cqh] -rotate-[5deg] text-giyu-ink max-md:left-[1.5cqw] max-md:top-[36cqh]'
        style={{ animationDelay: '2.4s' }}
      >
        <strong>冨岡義勇</strong>
        <span className='text-[#8b3947]'>水柱｜水之呼吸</span>
      </div>
      <div
        className='hx-b-tape left-[63cqw] top-[20.5cqh] rotate-[4deg] text-shinobu-ink max-md:left-[56cqw] max-md:top-[74cqh]'
        style={{ animationDelay: '2.8s' }}
      >
        <strong>胡蝶忍</strong>
        <span className='text-[#9b6aa8]'>蟲柱｜蟲之呼吸</span>
      </div>

      {/* 蝴蝶：一隻停在義勇形狀的斜切邊上 */}
      <div
        className='hx-abs left-[36cqw] top-[5.6cqh] hx-fly-r max-md:left-[53cqw] max-md:top-[1cqh]'
        style={{ animationDelay: '2.6s' }}
      >
        <Butterfly size={42} colors={['#c9b3ec', '#f2b7c6']} flaps={6} delay={2.6} restAt={5.2} />
      </div>
      <div
        className='hx-abs left-[73cqw] top-[42cqh] hx-fly-r max-md:left-[87cqw] max-md:top-[52cqh]'
        style={{ animationDelay: '3s' }}
      >
        <Butterfly
          size={28}
          colors={['#9372c6', '#e8ddfa']}
          flaps={5}
          delay={3}
          restAt={5.6}
          restPeriod={2.6}
        />
      </div>

      {/*
       * 照片是自己拍的周邊，但上面的角色圖仍是官方繪製。只寫版權表記會讓人誤以為這是官方網站，
       * 所以要明講本站非官方、照片來源與角色版權歸屬，並留下侵權撤除的管道
       */}
      <p className='hx-b-credit'>
        本站為非官方粉絲網站，圖片為站長自行拍攝的收藏周邊
        <br />
        角色版權 ©吾峠呼世晴／集英社・アニプレックス・ufotable
        <br />
        如有侵權疑慮，請
        <a href={CONTACT_MAILTO}>來信告知</a>
        ，將立即移除
      </p>

      {/* 標題與入口 */}
      <h1 className='hx-b-title'>義忍圖鑑</h1>
      <p className='hx-b-sub'>冨岡義勇 × 胡蝶忍　周邊收藏典藏</p>
      <nav className='hx-b-tags' aria-label='收藏圖鑑入口'>
        {TAGS.map((t, i) => (
          <Link
            key={t.to}
            to={t.to}
            className='hx-b-tag'
            style={{ rotate: `${t.rot}deg`, animationDelay: `${3.8 + i * 0.2}s` }}
          >
            {t.mark}
            {t.label}
            <ArrowRight className='hx-arrow' size={14} strokeWidth={1.4} aria-hidden='true' />
          </Link>
        ))}
        <Link to={ENTRIES.all.to} className='hx-b-cta'>
          {ENTRIES.all.label}
          <ArrowRight size={14} strokeWidth={1.4} aria-hidden='true' />
        </Link>
      </nav>
    </section>
  );
}

export default memo(HeroCollage);
