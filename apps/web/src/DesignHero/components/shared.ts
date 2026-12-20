import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ROUTES } from '@/routers/paths';

/*
 * 四個 Hero 探索方案共用的資料、亂數與動畫 hook（元件放在 motifs.tsx）。
 */

/*
 * 官方彩色漫畫圖去背，只在探索方案裡試用，正式使用前要另外確認授權。
 * 圖只放在正式站的 Supabase storage（本機 Supabase 沒有這個 bucket），所以直接指向正式站的公開網址。
 */
const CHAR_BASE = 'https://jzqgjqwqnyhmwqvpaxiy.supabase.co/storage/v1/object/public/characters';
export const CHAR_IMG = {
  giyu: `${CHAR_BASE}/giyu.png`,
  shinobu: `${CHAR_BASE}/shinobu.png`,
};
/** 原圖尺寸，用來算等比例的寬高 */
export const CHAR_RATIO = { giyu: 378 / 660, shinobu: 484 / 516 };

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
 * 手機版斷點，和 heroExplore.css 的 @media (max-width: 767px) 一致。
 * 散落元素（花瓣、水滴、交錯線）的座標是亂數或算出來的，寫不成固定 class，所以由 JS 依斷點選一組資料。
 */
const NARROW_QUERY = '(max-width: 767px)';
const subscribeNarrow = (onChange: () => void) => {
  const mq = window.matchMedia(NARROW_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};
export const useNarrow = () =>
  useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW_QUERY).matches);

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
    fadeOutAt?: number;
  },
) {
  const ref = useRef<T>(null);
  const { from, delay, duration, fadeOutAt } = options;
  useEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion()) return;
    const els = Array.from(root.querySelectorAll(selector));
    const animations = els.map((el, i) => {
      const f = from(i);
      const start = `translate(${f.x}px, ${f.y}px) rotate(${f.r ?? 0}deg) scale(${f.s ?? 1})`;
      const keyframes: Keyframe[] = fadeOutAt
        ? [
            { transform: start, opacity: 0 },
            { transform: 'none', opacity: 1, offset: 0.7 },
            { transform: 'none', opacity: 0 },
          ]
        : [
            { transform: start, opacity: 0 },
            { transform: 'none', opacity: 1 },
          ];
      return el.animate(keyframes, {
        duration: fadeOutAt ?? duration,
        delay: delay(i),
        easing: 'cubic-bezier(.16,1,.3,1)',
        fill: fadeOutAt ? 'forwards' : 'backwards',
      });
    });
    return () => animations.forEach((a) => a.cancel());
  }, [selector, from, delay, duration, fadeOutAt]);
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
