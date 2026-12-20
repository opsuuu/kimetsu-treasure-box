import { DEFAULT_THEME, THEME_STORAGE_KEY, THEMES, type Theme } from '@/constants/theme';

// 主題的真正狀態在 <html data-theme> 與 localStorage；第一次繪製前由 index.html 的 inline script
// 設定（見 vite.config.ts 的 themeInitScript），這裡只負責之後的讀取、切換與通知。

/**
 * 首頁和詳細頁還沒有玻璃主題，正式站開放前要保持關閉。
 * 關閉時 inline script 一律套用 classic，setTheme 也不會生效。
 */
export const isThemeSwitchEnabled = import.meta.env.VITE_THEME_SWITCH === 'true';

const listeners = new Set<() => void>();

export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme === value);
}

export function getTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : DEFAULT_THEME;
}

export function setTheme(theme: Theme): void {
  if (!isThemeSwitchEnabled || theme === getTheme()) return;

  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 無痕模式或瀏覽器封鎖儲存時寫不進去；主題仍會套用到這次瀏覽，只是重新整理後回到預設
  }
  listeners.forEach((listener) => listener());
}

let activeTransition: ViewTransition | null = null;

/**
 * 帶轉場的主題切換：新主題從 origin（畫面座標）圓形展開，樣式在 App.css 的「主題切換轉場」。
 * 開了「減少動態」或瀏覽器不支援 View Transitions 時直接換。回傳的 Promise 在轉場結束後 resolve。
 */
export function switchTheme(theme: Theme, origin: { x: number; y: number }): Promise<void> {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('startViewTransition' in document)) {
    setTheme(theme);
    return Promise.resolve();
  }

  const root = document.documentElement;
  root.style.setProperty('--theme-vt-x', `${origin.x}px`);
  root.style.setProperty('--theme-vt-y', `${origin.y}px`);
  root.dataset.themeTransition = '';

  const transition = document.startViewTransition(() => setTheme(theme));
  activeTransition = transition;
  return transition.finished.finally(() => {
    // 連按時新的轉場會中斷舊的；舊的結束時不能清掉新轉場還在用的座標
    if (activeTransition !== transition) return;
    activeTransition = null;
    root.style.removeProperty('--theme-vt-x');
    root.style.removeProperty('--theme-vt-y');
    delete root.dataset.themeTransition;
  });
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
