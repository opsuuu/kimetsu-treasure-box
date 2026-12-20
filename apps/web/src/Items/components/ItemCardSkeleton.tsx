import { CharacterSeal, type SealCharacter } from './CharacterSeal';

const SEAL_ORDER: SealCharacter[] = ['giyu', 'shinobu', 'both'];

/* 玻璃主題：佔位區塊換成一道淡淡的虹彩光從右掃到左，取代角色印閃爍（開了「減少動態」時只留靜止的漸層） */
const IRIS_SWEEP =
  'glass:bg-[linear-gradient(110deg,#ebe9f7_30%,#dfe8fb_44%,#f3e1ee_52%,#ebe9f7_66%)] glass:bg-size-[260%_100%] glass:motion-safe:animate-iris-sweep';

/** index 用來輪流顯示三種角色印，並錯開閃爍的時間，讓一整排骨架不會同步閃 */
export function ItemCardSkeleton({ index }: { index: number }) {
  return (
    <div
      className='flex min-w-0 flex-col rounded-xs border border-line bg-white glass:rounded-3xl glass:border-white/80 glass:bg-white/80 glass:shadow-glass-card'
      aria-hidden='true'
    >
      {/* 封面圖佔位 */}
      <div
        className={`flex aspect-square items-center justify-center bg-line/20 glass:mx-1.5 glass:mt-1.5 glass:rounded-2xl ${IRIS_SWEEP}`}
      >
        <span
          className='text-ink-3 opacity-50 motion-safe:animate-seal-pulse glass:hidden'
          style={{ animationDelay: `${(index % 6) * 0.25}s` }}
        >
          <CharacterSeal
            character={SEAL_ORDER[index % SEAL_ORDER.length]}
            className='size-7.5'
            detail='full'
          />
        </span>
      </div>

      {/* 內容佔位：類別、名稱、價格 */}
      <div className='flex flex-col gap-1.5 border-t border-line/70 px-2.5 pt-2.5 pb-3 glass:border-t-0'>
        <div className={`h-2.5 w-2/5 bg-line/45 glass:rounded-md ${IRIS_SWEEP}`} />
        <div className={`h-2.5 w-9/10 bg-line/45 glass:rounded-md ${IRIS_SWEEP}`} />
        <div className={`h-2.5 w-3/10 bg-line/45 glass:rounded-md ${IRIS_SWEEP}`} />
      </div>
    </div>
  );
}
