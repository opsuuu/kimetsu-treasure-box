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
  useHeroLayout,
} from '../../heroShared';
import './hero.css';
import './classicHero.css';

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

/**
 * 散在兩個形狀周圍的花瓣（進場時飛入），落點避開照片裡的臉：大立牌和 Q 版公仔都算。
 * faces 的範圍是照片換成周邊實拍後重新量的，換照片或改 object-position 後要重新量。
 */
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
 * 進場（約 2 秒）快結束時才開始，每片的週期與起始時間錯開，看起來不會成群一起掉。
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
      delay: 1.5 + fall() * 9,
      drift: i % 4 < 2 ? 'hero-fall-r' : 'hero-fall-l',
      color: ['#cdb8f0', '#b9a2e6', '#e3d6f8', '#a58fe6'][i % 4],
    };
  });
}

/*
 * 交錯的線（以 0～100 寫，畫在 vb 大小的 viewBox 上）：水線從左下穿過義勇，紫線從右上穿過忍，
 * 在 meet 交會，交會點蓋上共同刀鍔。桌機的水線橫穿義勇腰帶的高度（約 y 56），紫線離開刀鍔後往正下方走，
 * 兩條線都從公仔上方或旁邊經過。線條和刀鍔都疊在照片上面，所以要繞開照片裡的臉，
 * 包括大立牌和前面的 Q 版公仔：桌機公仔在 (30.5, 73.6)、(63.7, 83.4)，
 * 手機在 (49.4, 38.9)、(83.1, 69.8)（以 390 寬量），平板在 (39, 48)、(82, 75)（以 768×1024 量）。
 * 手機版義勇公仔剛好坐在兩個形狀交疊處，所以 meet 移到它左下方、落在忍形狀的左緣上。
 * 平板的忍大立牌臉約在 (66, 44)，meet 放在交疊處下緣，兩條線都從臉的下方經過。
 * 換照片或改 object-position 後要重新檢查。
 */
const LAYOUT = {
  wide: {
    vb: [1280, 728],
    dash: 'M2 18 L46 32',
    water: 'M0 74 C7 64 13 56 25 55.6 S36 61 41.4 60 S58 80 80 72 S94 66 100 70',
    wing: 'M86 0 C80 14 74 34 66 46 S48 57 41.4 60 S38 82 36 100',
    petals: makePetals(
      [
        { x0: 18, x1: 30, y0: 12, y1: 34 },
        { x0: 46, x1: 58, y0: 27, y1: 49 },
        { x0: 26, x1: 35, y0: 66, y1: 82 },
        { x0: 59, x1: 69, y0: 75, y1: 92 },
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
        { x0: 50, x1: 73, y0: 41, y1: 58 },
        { x0: 44, x1: 56, y0: 33, y1: 45 },
        { x0: 72, x1: 92, y0: 62, y1: 80 },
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
  tablet: {
    vb: [768, 952],
    dash: 'M0 22 L40 32',
    water: 'M0 70 C8 64 16 62 26 62 S40 60.5 47 59 S62 66 76 64 S94 62 100 64',
    wing: 'M100 30 C94 44 86 52 76 56 S56 57 47 59 S40 80 38 100',
    petals: makePetals(
      [
        { x0: 24, x1: 36, y0: 10, y1: 22 },
        { x0: 59, x1: 73, y0: 38, y1: 50 },
        { x0: 33, x1: 45, y0: 43, y1: 53 },
        { x0: 76, x1: 89, y0: 70, y1: 81 },
      ],
      { x: [56, 96], y: [30, 80] },
      { x: [2, 40], y: [8, 60] },
    ),
    falling: makeFalling({ x: [1, 14], y: [8, 26] }, { x: [60, 74], y: [4, 14] }),
    drops: [
      { left: 3, top: 60, size: 15 },
      { left: 6, top: 64.5, size: 10 },
      { left: 2.2, top: 67.5, size: 12 },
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
const petalDelay = (i: number) => 700 + i * 45;

const TAGS = [
  { ...ENTRIES.giyu, mark: <GiyuTsuba size={18} />, rot: -2.5 },
  { ...ENTRIES.both, mark: <BothTsuba size={18} />, rot: 1.5 },
  { ...ENTRIES.shinobu, mark: <ShinobuTsuba size={18} />, rot: -1 },
];

/**
 * B. Organic Collage：兩人各被裁成一個有機形狀，錯位疊在一起，留白很多。
 * 水線（義勇）和紫色曲線（忍）從兩端穿過各自的形狀，在兩個形狀交疊處交會，交會點蓋上共同刀鍔。
 *
 * 進場的動勢是「把剪好的紙片放到桌上」：照片、色紙條、名牌都用小位移＋小旋轉落定，
 * 每個動作在上一個做到三、四成時就開始，約 2 秒內全部放定（時間點寫在 classicHero.css 開頭）。
 */
function ClassicHero() {
  const petalsRef = useFlyIn<HTMLDivElement>('.hero-b-petal', {
    from: petalFrom,
    delay: petalDelay,
    duration: 1600,
  });
  const layout = LAYOUT[useHeroLayout()];
  const [vbW, vbH] = layout.vb;

  return (
    <section className='hero-root hero-b' aria-label='義忍圖鑑'>
      <svg width='0' height='0' className='absolute' aria-hidden='true'>
        <defs>
          <clipPath id='hero-b-clip-g' clipPathUnits='objectBoundingBox'>
            <path d={CLIP_GIYU} />
          </clipPath>
          <clipPath id='hero-b-clip-s' clipPathUnits='objectBoundingBox'>
            <path d={CLIP_SHINOBU} />
          </clipPath>
        </defs>
      </svg>

      {/* 背景：青海波＋局部點綴、持續擺動的紫藤 */}
      <Seigaiha id='hero-b-sg' color='rgba(90,140,180,.16)' />
      <Wisteria
        className='hero-b-wis hero-b-wis-corner'
        width={260}
        height={330}
        count={13}
        seed={23}
        lengthAt={cornerLength}
        branch={false}
        sway
      />
      <Wisteria
        className='hero-b-wis hero-b-wis-mid'
        width={260}
        height={190}
        count={11}
        seed={31}
        lengthAt={archLength}
        branch={false}
        sway
      />

      {/* 拼貼用的色紙條 */}
      <div className='hero-b-strip is-giyu hero-b-strip-g left-[4cqw] top-[63cqh] h-[7cqh] w-[30cqw] -rotate-8 bg-[#8b3947]/85 max-md:left-0 max-md:top-[51cqh] max-md:h-[3.6cqh] max-md:w-[26cqw]' />

      {/* 義勇的斜直虛線：放在裁切形狀後面，只從形狀外露出來，不壓到人物 */}
      <svg
        className='hero-abs inset-0 size-full'
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio='none'
        aria-hidden='true'
      >
        <path
          className='[animation:hero-fade_.8s_ease_.5s_both]'
          d={scalePath(layout.dash, vbW, vbH)}
          fill='none'
          stroke='#8b3947'
          strokeWidth='1'
          strokeDasharray='6 8'
          opacity='.6'
        />
      </svg>

      {/* 義勇 */}
      <div className='hero-b-shape-wrap hero-b-g'>
        <div className='hero-b-shape'>
          <img src={CHAR_PHOTO.giyu} alt='冨岡義勇的壓克力立牌（站長收藏實拍）' />
        </div>
      </div>
      {/* 忍 */}
      <div className='hero-b-shape-wrap hero-b-s'>
        <div className='hero-b-shape'>
          <img src={CHAR_PHOTO.shinobu} alt='胡蝶忍的壓克力立牌（站長收藏實拍）' />
        </div>
      </div>

      {/* 交錯的線：水線從左下穿過義勇，紫線從右上穿過忍，在交疊處交會 */}
      <svg
        className='hero-abs inset-0 size-full'
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio='none'
        aria-hidden='true'
      >
        <path
          className='hero-draw'
          pathLength={1}
          d={scalePath(layout.water, vbW, vbH)}
          fill='none'
          stroke='#3d7ca8'
          strokeWidth='2'
          style={{ animationDelay: '.75s' }}
        />
        <path
          className='hero-draw'
          pathLength={1}
          d={scalePath(layout.wing, vbW, vbH)}
          fill='none'
          stroke='#9372c6'
          strokeWidth='1.3'
          style={{ animationDelay: '.9s' }}
        />
      </svg>
      <BothTsuba
        size={44}
        className='hero-b-both hero-abs left-[39.7cqw] top-[56.4cqh] [animation:hero-stamp_.5s_cubic-bezier(.22,1,.36,1)_1.3s_both] max-md:left-[calc(40cqw-22px)] max-md:top-[calc(47cqh-22px)]'
      />

      {/* 水滴（義勇）與花瓣（忍） */}
      {layout.drops.map((d, i) => (
        <svg
          key={i}
          className='hero-abs [animation:hero-sink_.8s_cubic-bezier(.22,1,.36,1)_both]'
          style={{ left: `${d.left}cqw`, top: `${d.top}cqh`, animationDelay: `${1 + i * 0.06}s` }}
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
            className='hero-b-petal hero-abs'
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
            className={`hero-fall ${p.drift}`}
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
      <div className='hero-b-strip is-shinobu hero-b-strip-s left-[61cqw] top-[29cqh] h-[3.4cqh] w-[18cqw] -rotate-3 bg-[linear-gradient(90deg,#f2b7c6,#c9b3ec_55%,#b7e2d2)] opacity-80 max-md:left-[52cqw] max-md:top-[79.5cqh] max-md:h-[2.4cqh] max-md:w-[40cqw]' />

      {/* 名牌膠帶 */}
      <div
        className='hero-b-tape hero-b-tape-g left-[3.4cqw] top-[33cqh] -rotate-5 text-giyu-ink max-md:left-[1.5cqw] max-md:top-[36cqh]'
        style={{ animationDelay: '.95s' }}
      >
        <strong>冨岡義勇</strong>
        <span className='text-[#8b3947]'>水柱｜水之呼吸</span>
      </div>
      <div
        className='hero-b-tape hero-b-tape-s left-[63cqw] top-[20.5cqh] rotate-4 text-shinobu-ink max-md:left-[56cqw] max-md:top-[74cqh]'
        style={{ animationDelay: '1.1s' }}
      >
        <strong>胡蝶忍</strong>
        <span className='text-[#9b6aa8]'>蟲柱｜蟲之呼吸</span>
      </div>

      {/* 蝴蝶：一隻停在義勇形狀的斜切邊上 */}
      <div
        className='hero-b-fly-1 hero-abs left-[36cqw] top-[5.6cqh] hero-fly-r max-md:left-[53cqw] max-md:top-[1cqh]'
        style={{ animationDelay: '1s' }}
      >
        <Butterfly size={42} colors={['#c9b3ec', '#f2b7c6']} flaps={6} delay={1.3} restAt={3.2} />
      </div>
      <div
        className='hero-b-fly-2 hero-abs left-[73cqw] top-[42cqh] hero-fly-r max-md:left-[87cqw] max-md:top-[52cqh]'
        style={{ animationDelay: '1.3s' }}
      >
        <Butterfly
          size={28}
          colors={['#9372c6', '#e8ddfa']}
          flaps={5}
          delay={1.6}
          restAt={3.5}
          restPeriod={2.6}
        />
      </div>

      {/*
       * 照片是自己拍的周邊，但上面的角色圖仍是官方繪製。只寫版權表記會讓人誤以為這是官方網站，
       * 所以要明講本站非官方、照片來源與角色版權歸屬，並留下侵權撤除的管道
       */}
      <p className='hero-b-credit'>
        本站為非官方粉絲網站，圖片為站長自行拍攝的收藏周邊
        <br />
        角色版權 ©吾峠呼世晴／集英社・アニプレックス・ufotable
        <br />
        如有侵權疑慮，請
        <a href={CONTACT_MAILTO}>來信告知</a>
        ，將立即移除
      </p>

      {/* 標題與入口 */}
      <h1 className='hero-b-title'>義忍圖鑑</h1>
      <p className='hero-b-sub'>冨岡義勇 × 胡蝶忍　周邊收藏典藏</p>
      <nav className='hero-b-tags' aria-label='收藏圖鑑入口'>
        {TAGS.map((t, i) => (
          <Link
            key={t.to}
            to={t.to}
            className='hero-b-tag'
            style={{ rotate: `${t.rot}deg`, animationDelay: `${1.1 + i * 0.08}s` }}
          >
            {t.mark}
            {t.label}
            <ArrowRight className='hero-arrow' size={14} strokeWidth={1.4} aria-hidden='true' />
          </Link>
        ))}
        <Link to={ENTRIES.all.to} className='hero-b-cta'>
          {ENTRIES.all.label}
          <ArrowRight size={14} strokeWidth={1.4} aria-hidden='true' />
        </Link>
      </nav>
    </section>
  );
}

export default memo(ClassicHero);
