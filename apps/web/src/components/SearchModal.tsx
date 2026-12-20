import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Search, X } from 'lucide-react';
import { ROUTES } from '@/routers/paths';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTIONS = ['冨岡義勇', '胡蝶しのぶ', '誕生日', '明治村', 'アクリルスタンド'];

/**
 * 全螢幕搜尋；玻璃主題是半透明的磨砂層，看得到後面的頁面。用原生 <dialog> 的 showModal()：背後的頁面會變成 inert（點不到、Tab 不到），
 * Esc 會觸發 close 事件，關閉後瀏覽器把焦點還給開啟前的元素（Header 的搜尋按鈕）。
 */
export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [prevOpen, setPrevOpen] = useState(isOpen);

  // 每次開啟都從空白搜尋開始
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) setQuery('');
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    inputRef.current?.focus();
    // dialog 不會擋住背後頁面的捲動（iOS 在搜尋層上滑動會捲到後面），開著時鎖住 <html>
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const search = (keyword: string) => {
    const q = keyword.trim();
    if (!q) return;
    navigate(`${ROUTES.ITEMS}?search=${encodeURIComponent(q)}`);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label='搜尋商品'
      onClose={onClose}
      className='fixed inset-0 m-0 size-full max-h-none max-w-none bg-surface p-0 font-sans text-ink-1 backdrop:bg-transparent glass:bg-surface/50 glass:backdrop-blur-xl glass:backdrop-saturate-150'
    >
      <button
        type='button'
        onClick={onClose}
        aria-label='關閉搜尋'
        className='absolute top-[calc(.5rem+env(safe-area-inset-top))] right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-line/45 hover:text-ink-1 glass:hover:bg-white/75 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink-1'
      >
        <X size={20} strokeWidth={1.4} />
      </button>

      <div className='mx-auto max-w-160 px-6 pt-[calc(5.5rem+env(safe-area-inset-top))]'>
        <form
          role='search'
          onSubmit={(e) => {
            e.preventDefault();
            search(query);
          }}
        >
          {/* 只有底線的輸入框；focus 時底線換成標示色。玻璃主題是膠囊，focus 時外圈多一圈淡紫光 */}
          <label className='flex items-center gap-3 border-b border-ink-2 py-2.5 transition-[border-color,box-shadow] focus-within:border-mark glass:min-h-13 glass:rounded-full glass:border glass:border-white/80 glass:bg-white/75 glass:px-4.5 glass:py-0 glass:shadow-glass-field glass:focus-within:border-mark/45 glass:focus-within:ring-4 glass:focus-within:ring-mark/14'>
            <Search size={20} strokeWidth={1.4} className='shrink-0 text-ink-2' />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              enterKeyHint='search'
              aria-label='商品名稱'
              placeholder='輸入商品名稱（日文或中文）'
              className='min-w-0 flex-1 bg-transparent font-mincho text-[19px] tracking-[.1em] text-ink-1 caret-mark outline-none placeholder:text-[15px] placeholder:tracking-[.12em] placeholder:text-ink-3 glass:font-sans glass:text-[17px] glass:tracking-wide glass:placeholder:tracking-wide'
            />
          </label>
        </form>
        <p className='mt-2.5 text-[11px] tracking-[.15em] text-ink-3 glass:pl-4.5 glass:tracking-wider'>
          輸入後按 Enter 搜尋
        </p>

        {/* 建議關鍵字：點了直接搜尋 */}
        <p
          id='search-suggestions'
          className='mt-7 mb-1.5 text-[11px] tracking-[.25em] text-ink-3 glass:mb-2.5 glass:tracking-widest'
        >
          試試看
        </p>
        <ul aria-labelledby='search-suggestions' className='flex flex-wrap gap-x-5.5 glass:gap-2'>
          {SUGGESTIONS.map((keyword) => (
            <li key={keyword}>
              <button
                type='button'
                onClick={() => search(keyword)}
                className='min-h-10 cursor-pointer text-[14px] text-ink-2 underline decoration-line underline-offset-6 transition-colors hover:text-ink-1 hover:decoration-mark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1 glass:min-h-9 glass:rounded-full glass:border glass:border-white/80 glass:bg-white/75 glass:px-3.5 glass:py-1.5 glass:text-ink-1 glass:no-underline glass:shadow-glass-pill glass:hover:border-mark/35'
              >
                {keyword}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
