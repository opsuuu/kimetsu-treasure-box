import { useState } from 'react';
import { Link } from 'react-router';
import type { ItemDetail } from '@/services/items';
import { ROUTES } from '@/routers/paths';
import { INK_CLASS, SHORT_NAME } from '../characters';
import { CharacterSeal, type SealCharacter } from './CharacterSeal';

/* 切換角色時角色印依序動：等標題暈染開始暈開後才輪到第一張，之後每張晚一點 */
const CUE_START_MS = 450;
const CUE_STEP_MS = 80;

function getSealCharacter(slugs: string[]): SealCharacter | null {
  const hasGiyu = slugs.includes('giyu');
  const hasShinobu = slugs.includes('shinobu');
  if (hasGiyu && hasShinobu) return 'both';
  if (hasGiyu) return 'giyu';
  if (hasShinobu) return 'shinobu';
  return null;
}

/** cueIndex：有給時，角色印在掛載後依這個順序播一次切換角色的提示動態 */
export function ItemCard({ item, cueIndex }: { item: ItemDetail; cueIndex?: number }) {
  const [imageFailed, setImageFailed] = useState(false);
  const categoryLabel = item.categories?.name_tw ?? '';
  const characters = item.item_characters.map((ic) => ic.characters).filter((c) => c !== null);
  const sealCharacter = getSealCharacter(characters.map((c) => c.slug));
  const characterNames = characters.map((c) => c.name ?? '').join('・');
  const showImage = Boolean(item.image_cover_url) && !imageFailed;

  return (
    <Link
      to={ROUTES.ITEM_DETAIL(item.slug)}
      className='group/seal @container relative flex min-w-0 flex-col rounded-xs border border-line bg-white font-sans text-inherit no-underline transition-[translate,scale,box-shadow] duration-450 ease-[cubic-bezier(.16,1,.3,1)] hover:shadow-[0_12px_24px_-14px_rgba(46,40,32,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-1 focus-visible:ring-offset-2 focus-visible:ring-offset-surface motion-safe:hover:-translate-y-0.75 motion-safe:pointer-coarse:active:scale-97 motion-safe:pointer-coarse:active:duration-120'
    >
      {/* 封面圖：圖片區保持純白 */}
      <div className='relative flex aspect-square items-center justify-center overflow-hidden bg-white'>
        {showImage ? (
          <img
            src={item.image_cover_url ?? undefined}
            alt=''
            className='block size-full object-contain p-[8%] transition-[scale] duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-safe:group-hover/seal:scale-104'
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className='font-mincho text-[2rem] text-line select-none' aria-hidden='true'>
            無
          </span>
        )}
      </div>

      {/* 內容：類別＋角色印、名稱、價格＋盲抽 */}
      <div className='flex min-w-0 flex-1 flex-col gap-1.5 border-t border-line/70 px-2.5 pt-2.5 pb-3 @min-[210px]:px-3.5 @min-[210px]:pt-3.5 @min-[210px]:pb-4'>
        <div className='flex min-w-0 items-center justify-between gap-2'>
          <span className='min-w-0 truncate text-[11px] tracking-[.14em] text-ink-3'>
            {categoryLabel}
          </span>
          {sealCharacter && (
            <span
              className={`ml-auto inline-flex shrink-0 items-center gap-1 font-mincho text-[11px] tracking-[.12em] ${INK_CLASS[sealCharacter]}`}
              title={characterNames}
            >
              <CharacterSeal
                character={sealCharacter}
                className='size-4 shrink-0'
                cueDelayMs={
                  cueIndex === undefined ? undefined : CUE_START_MS + cueIndex * CUE_STEP_MS
                }
              />
              {SHORT_NAME[sealCharacter]}
            </span>
          )}
        </div>

        <p
          className='line-clamp-2 flex-1 font-mincho text-[14px] leading-[1.8] tracking-[.05em] text-ink-1 @min-[210px]:text-[15px]'
          title={item.name_jp}
        >
          {item.name_jp}
        </p>

        <div className='flex items-center justify-between gap-2'>
          {item.price != null ? (
            <span className='text-[13px] tracking-[.1em] text-price tabular-nums'>
              ¥{item.price.toLocaleString()}
            </span>
          ) : (
            <span className='text-[12px] tracking-[.1em] text-ink-3'>價格未登錄</span>
          )}
          {item.is_blind_box && (
            <span className='shrink-0 border border-mark/70 pr-0.75 pl-1.5 font-mincho text-[11px] leading-normal tracking-[.2em] text-mark'>
              盲抽
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
