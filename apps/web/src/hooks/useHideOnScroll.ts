import { useEffect, useState } from 'react';

/** 單次捲動小於這個距離不改變狀態，避免手指微動造成閃爍 */
const JITTER_PX = 4;
/** 離頁面頂部這段距離內一律顯示，剛進頁面輕輕一捲不會就消失 */
const TOP_ZONE_PX = 200;

/**
 * 往下捲時回傳 true（該隱藏），往上捲時回傳 false。
 * 用於手機篩選區：往下看商品時讓出空間，往上捲就能再切換篩選。
 */
export const useHideOnScroll = (): boolean => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastY + JITTER_PX && y > TOP_ZONE_PX) {
        setHidden(true);
        lastY = y;
      } else if (y < lastY - JITTER_PX || y <= TOP_ZONE_PX) {
        setHidden(false);
        lastY = y;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return hidden;
};
