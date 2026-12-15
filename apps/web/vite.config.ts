import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import {
  DEFAULT_THEME,
  THEME_PREVIEW_PARAM,
  THEME_STORAGE_KEY,
  THEMES,
} from './src/constants/theme';

/**
 * 產生在第一次繪製前設定 <html data-theme> 的同步 script，避免先閃一下預設主題。
 * 這段會原樣輸出到 index.html，所以只用 ES5 語法，也不能 import 任何東西。
 */
function themeInitScript({ enabled, preview }: { enabled: boolean; preview: boolean }) {
  const themes = JSON.stringify(THEMES);
  const readSaved = enabled
    ? `try { var saved = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}); if (themes.indexOf(saved) !== -1) theme = saved; } catch (e) {}`
    : '';
  const readPreview = preview
    ? `var param = new URLSearchParams(location.search).get(${JSON.stringify(THEME_PREVIEW_PARAM)}); if (themes.indexOf(param) !== -1) theme = param;`
    : '';
  return `(function () { var themes = ${themes}; var theme = ${JSON.stringify(DEFAULT_THEME)}; ${readSaved} ${readPreview} document.documentElement.dataset.theme = theme; })();`;
}

function themeInitPlugin(): Plugin {
  let enabled = false;
  let preview = false;
  return {
    name: 'kimetsu-theme-init',
    configResolved(config) {
      // 和前端 lib/theme.ts 讀同一個 import.meta.env，旗標兩邊才會一致
      enabled = config.env.VITE_THEME_SWITCH === 'true';
      preview = config.command === 'serve';
    },
    transformIndexHtml() {
      return [{ tag: 'script', children: themeInitScript({ enabled, preview }), injectTo: 'head' }];
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), themeInitPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
