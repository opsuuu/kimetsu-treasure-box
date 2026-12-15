import { CharacterSeal, type SealCharacter } from './CharacterSeal';

const SEAL_ORDER: SealCharacter[] = ['giyu', 'shinobu', 'both'];

/** index 用來輪流顯示三種角色印，並錯開閃爍的時間，讓一整排骨架不會同步閃 */
export function ItemCardSkeleton({ index }: { index: number }) {
  return (
    <div
      className='flex min-w-0 flex-col rounded-xs border border-line bg-white'
      aria-hidden='true'
    >
      {/* 封面圖佔位 */}
      <div className='flex aspect-square items-center justify-center bg-line/20'>
        <span
          className='text-ink-3 opacity-50 motion-safe:animate-seal-pulse'
          style={{ animationDelay: `${(index % 6) * 0.25}s` }}
        >
          <CharacterSeal character={SEAL_ORDER[index % SEAL_ORDER.length]} className='size-7.5' />
        </span>
      </div>

      {/* 內容佔位：類別、名稱、價格 */}
      <div className='flex flex-col gap-1.5 border-t border-line/70 px-2.5 pt-2.5 pb-3'>
        <div className='h-2.5 w-2/5 bg-line/45' />
        <div className='h-2.5 w-9/10 bg-line/45' />
        <div className='h-2.5 w-3/10 bg-line/45' />
      </div>
    </div>
  );
}
