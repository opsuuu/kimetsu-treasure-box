import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ROUTES } from '@/routers/paths';
import giyuCutout from '@/assets/hero/giyu-stand-cutout.webp';
import giyuPhoto from '@/assets/hero/giyu-stand-photo.webp';
import shinobuCutout from '@/assets/hero/shinobu-stand-cutout.webp';
import shinobuPhoto from '@/assets/hero/shinobu-stand-photo.webp';

/*
 * 首頁 Hero（ClassicHero、GlassHero）共用的資料、亂數與動畫 hook（元件放在 components/hero/motifs.tsx）。
 * /design/hero 探索頁的 A、C 方案也沿用這裡的資料。
 */

/*
 * 人物圖是站長收藏的壓克力大立牌實拍，不使用官方圖檔（官方圖用在公開網站的授權無法確認）。
 * 照片保留拍攝背景（PRODUCT.md 素材規則：官方立繪不去背）；只有 D 的字母裡用去背版，
 * 因為字母只透出紋理，露出窗簾背景會很亂。去背版裁到小公仔上方，只有半身。
 * 檔案都是 canvas 重新編碼的 WebP，不帶 EXIF／GPS。
 */
export const CHAR_PHOTO = { giyu: giyuPhoto, shinobu: shinobuPhoto };
/** ratio 是去背圖的寬／高，用來算等比例的寬 */
export const CHAR_CUTOUT = {
  giyu: { src: giyuCutout, ratio: 640 / 400 },
  shinobu: { src: shinobuCutout, ratio: 690 / 520 },
};

export const ENTRIES = {
  giyu: { label: '義勇の周邊', to: `${ROUTES.ITEMS}?character=giyu` },
  shinobu: { label: '忍の周邊', to: `${ROUTES.ITEMS}?character=shinobu` },
  both: { label: '共同周邊', to: `${ROUTES.ITEMS}?character=both` },
  all: { label: '翻開全部周邊', to: ROUTES.ITEMS },
};

/** 固定種子的亂數，讓紫藤、粒子每次重播的位置都一樣 */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/*
 * 版型斷點，要和 components/hero/ 裡 CSS 的 media query 字串完全一致：
 * 手機 (max-width: 767px)；平板直拿 (min-width: 768px) and (orientation: portrait)，寬度不設上限，
 * 所以 1024×1366 的 iPad Pro 直拿也算平板，橫拿平板維持桌機版。
 * 散落元素（花瓣、水滴、交錯線）的座標是亂數或算出來的，寫不成固定 class，所以由 JS 依版型選一組資料。
 */
const NARROW_QUERY = '(max-width: 767px)';
const TABLET_QUERY = '(min-width: 768px) and (orientation: portrait)';
export type HeroLayout = 'narrow' | 'tablet' | 'wide';
const subscribeLayout = (onChange: () => void) => {
  const mqs = [NARROW_QUERY, TABLET_QUERY].map((q) => window.matchMedia(q));
  mqs.forEach((mq) => mq.addEventListener('change', onChange));
  return () => mqs.forEach((mq) => mq.removeEventListener('change', onChange));
};
const currentLayout = (): HeroLayout => {
  if (window.matchMedia(NARROW_QUERY).matches) return 'narrow';
  if (window.matchMedia(TABLET_QUERY).matches) return 'tablet';
  return 'wide';
};
export const useHeroLayout = () => useSyncExternalStore(subscribeLayout, currentLayout);

/**
 * 用 Web Animations API 讓每個子元素從各自的位移飛回原位。
 * 位移每個元素都不同，CSS keyframes 寫不出來；重播時元件重新掛載，effect 會再跑一次。
 */
export function useFlyIn<T extends Element>(
  selector: string,
  options: {
    from: (i: number) => { x: number; y: number; r?: number; s?: number };
    delay: (i: number) => number;
    duration: number;
  },
) {
  const ref = useRef<T>(null);
  const { from, delay, duration } = options;
  useEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion()) return;
    const els = Array.from(root.querySelectorAll(selector));
    const animations = els.map((el, i) => {
      const f = from(i);
      const start = `translate(${f.x}px, ${f.y}px) rotate(${f.r ?? 0}deg) scale(${f.s ?? 1})`;
      const keyframes: Keyframe[] = [
        { transform: start, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ];
      return el.animate(keyframes, {
        duration,
        delay: delay(i),
        easing: 'cubic-bezier(.16,1,.3,1)',
        fill: 'backwards',
      });
    });
    return () => animations.forEach((a) => a.cancel());
  }, [selector, from, delay, duration]);
  return ref;
}

/* ---------- 花瓣、水滴 ---------- */

export const PETAL = 'M0 -6C3 -4 3.4 1 0 6C-3.4 1 -3 -4 0 -6Z';
export const DROP = 'M0 -9C2.6 -3.6 5 -0.6 5 3A5 5 0 0 1 -5 3C-5 -0.6 -2.6 -3.6 0 -9Z';

/**
 * 把以 0～100 寫的路徑座標換成 Hero 畫布座標（預設 1280×728）。
 * 路徑只能用 M／C／S／L 這類「x y 成對」的指令。
 */
export function scalePath(d: string, w = 1280, h = 728) {
  let i = 0;
  return d.replace(/-?\d*\.?\d+/g, (n) => {
    const v = (Number(n) * (i % 2 === 0 ? w : h)) / 100;
    i += 1;
    return v.toFixed(1);
  });
}

/* 版權聲明「來信告知」的收件信箱，主旨預先帶好方便辨認 */
export const CONTACT_MAILTO = `mailto:wendy229880@gmail.com?subject=${encodeURIComponent('義忍圖鑑：圖片版權聯絡')}`;
