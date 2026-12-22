import { memo } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import {
  BothTsuba,
  Butterfly,
  GiyuTsuba,
  Seigaiha,
  ShinobuTsuba,
  Wisteria,
} from '@/Home/components/hero/motifs';
import { CHAR_PHOTO, ENTRIES, scalePath } from '@/Home/heroShared';

/* 紫藤避開忍的臉和直排名字：x 是紫藤區塊內的 0～1 位置 */
const wisteriaLength = (x: number) =>
  x < 0.06 ? 0.25 + x * 8 : x < 0.14 ? 0.8 : x < 0.55 ? 0.48 : x < 0.68 ? 0.34 : 1;

const TOC = [
  { ...ENTRIES.giyu, mark: <GiyuTsuba size={18} /> },
  { ...ENTRIES.shinobu, mark: <ShinobuTsuba size={18} /> },
  { ...ENTRIES.both, mark: <BothTsuba size={18} /> },
];

/**
 * A. Living Archive：典藏冊的不對稱跨頁。
 * 義勇是大張的左頁，身影往上衝出紙頁（直線、縱向）；忍是較小、往下錯位的右頁，羽織往兩側展開（曲線、橫向）。
 * 兩頁之間由水紋線串起，蝴蝶從忍那側飛到義勇的紙頁上停下。
 */
function HeroArchive() {
  return (
    <section className='hx-hero hx-a' aria-label='義忍圖鑑'>
      <Seigaiha id='hx-a-sg' color='rgba(90,140,180,.16)' />

      {/* 紫藤：在紙頁後面垂下 */}
      <Wisteria
        className='hx-a-wis'
        width={720}
        height={336}
        count={34}
        seed={11}
        lengthAt={wisteriaLength}
      />

      {/* 左頁：義勇 */}
      <div className='hx-a-plate hx-a-plate-g'>
        <svg
          className='absolute inset-x-0 bottom-0 h-[30%] w-full'
          viewBox='0 0 540 160'
          preserveAspectRatio='none'
          aria-hidden='true'
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse
              key={i}
              className='hx-ripple'
              cx='370'
              cy='150'
              rx={60 + i * 48}
              ry={10 + i * 8}
              fill='none'
              stroke={i % 2 ? '#6aa0c0' : '#3d7ca8'}
              strokeWidth='1'
              vectorEffect='non-scaling-stroke'
              opacity={0.7 - i * 0.1}
              style={{ animationDelay: `${1.2 + i * 0.28}s` }}
            />
          ))}
        </svg>
      </div>
      <div className='hx-a-figure hx-a-figure-g'>
        <img src={CHAR_PHOTO.giyu} alt='冨岡義勇' />
      </div>
      <GiyuTsuba
        size={46}
        className='hx-abs left-[6.6cqw] top-[12.4cqh] [animation:hx-stamp_.6s_cubic-bezier(.2,.8,.3,1)_3s_both]'
      />
      <h2
        className='hx-a-name left-[8.4cqw] top-[22cqh] text-[4.6cqw] tracking-[.12em] text-giyu-ink'
        style={{ animationDelay: '2.6s' }}
      >
        冨岡義勇
      </h2>
      <p
        className='hx-a-role left-[13.6cqw] top-[22.6cqh] text-[#8b3947]'
        style={{ animationDelay: '3s' }}
      >
        水柱｜水之呼吸
      </p>

      {/* 右頁：忍 */}
      <div className='hx-a-plate hx-a-plate-s' />
      <div className='hx-a-figure hx-a-figure-s'>
        <img src={CHAR_PHOTO.shinobu} alt='胡蝶忍' />
      </div>
      <h2
        className='hx-a-name left-[76.4cqw] top-[24cqh] text-[3.7cqw] tracking-[.14em] text-shinobu-ink'
        style={{ animationDelay: '2.9s' }}
      >
        胡蝶忍
      </h2>
      <p
        className='hx-a-role left-[75cqw] top-[24.6cqh] text-[#9b6aa8]'
        style={{ animationDelay: '3.2s' }}
      >
        蟲柱｜蟲之呼吸
      </p>

      {/* 兩頁之間：水紋線＋共同刀鍔印 */}
      <svg
        className='hx-abs inset-0 size-full'
        viewBox='0 0 1280 728'
        preserveAspectRatio='none'
        aria-hidden='true'
      >
        <path
          className='hx-draw'
          pathLength={1}
          d={scalePath('M3 93.5 C14 91 22 96 33 93 S46 90.5 52 92.5 S66 95 80 91')}
          fill='none'
          stroke='#3d7ca8'
          strokeWidth='1.4'
          style={{ animationDelay: '1s' }}
        />
        <path
          className='hx-draw'
          pathLength={1}
          d={scalePath('M8 95.6 C20 94 30 97.5 44 95.2 S62 94 76 95.4')}
          fill='none'
          stroke='#b08ad8'
          strokeWidth='1'
          style={{ animationDelay: '1.5s' }}
        />
      </svg>
      <BothTsuba
        size={40}
        className='hx-abs left-[48.4cqw] top-[86.4cqh] [animation:hx-stamp_.6s_cubic-bezier(.2,.8,.3,1)_3.4s_both]'
      />

      {/* 蝴蝶：一隻從忍那側飛來、停在義勇紙頁的角上；一隻停在忍的紙頁上方 */}
      <div
        className='hx-abs left-[44.6cqw] top-[11.4cqh] hx-fly-r'
        style={{ animationDelay: '2.3s' }}
      >
        <Butterfly size={44} colors={['#c9b3ec', '#f2b7c6']} flaps={6} delay={2.3} />
      </div>
      <div
        className='hx-abs left-[67cqw] top-[25.6cqh] hx-fly-r'
        style={{ animationDelay: '2.8s' }}
      >
        <Butterfly size={30} colors={['#9372c6', '#e8ddfa']} flaps={5} delay={2.8} />
      </div>

      {/* 刊頭與目錄（收藏圖鑑入口） */}
      <div className='hx-a-masthead'>
        <h1>義忍圖鑑</h1>
        <p className='hx-a-sub'>
          冨岡義勇 × 胡蝶忍
          <br />
          周邊收藏典藏
        </p>
        <nav className='hx-a-toc' aria-label='收藏圖鑑入口'>
          {TOC.map((e, i) => (
            <Link key={e.to} to={e.to} style={{ animationDelay: `${3.8 + i * 0.18}s` }}>
              {e.mark}
              {e.label}
              <span className='hx-leader' aria-hidden='true' />
              <ArrowRight size={14} strokeWidth={1.4} aria-hidden='true' />
            </Link>
          ))}
          <Link to={ENTRIES.all.to} className='hx-a-cta'>
            {ENTRIES.all.label}
            <ArrowRight size={14} strokeWidth={1.4} aria-hidden='true' />
          </Link>
        </nav>
      </div>
    </section>
  );
}

export default memo(HeroArchive);
