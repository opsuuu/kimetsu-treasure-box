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

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
