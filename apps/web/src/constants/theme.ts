// 這個檔案同時被 vite.config.ts（產生 index.html 的防閃爍 inline script）和 lib/theme.ts 使用，
// 讓兩邊的 localStorage key 與主題清單只有一個來源。不要在這裡用到 DOM 或 import.meta.env，
// 否則 vite.config.ts 在 Node 端載入時會失敗。

export const THEMES = ['classic', 'glass'] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = 'classic';

export const THEME_LABELS: Record<Theme, string> = {
  classic: '經典日式',
  glass: '現代科技感',
};

export const THEME_STORAGE_KEY = 'kimetsu-theme';

/** dev 環境用 `?theme=glass` 預覽主題，只套用在該次載入，不寫入 localStorage */
export const THEME_PREVIEW_PARAM = 'theme';
