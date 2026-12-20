import { useEffect, useMemo, useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  useQuery,
  useInfiniteQuery,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import { Header } from '@/components';
import PageFooter from '@/components/PageFooter';
import { useCategories } from '@/hooks';
import {
  fetchFilteredItemIds,
  fetchItemsPage,
  fetchSearchPage,
  PAGE_SIZE,
  type ItemsPage,
  type PageCursor,
} from '@/services/items';
import { isCharacterFilter, type CharacterFilter } from './characters';
import { FilterBar } from './components/FilterBar';
import { GlassGround } from './components/GlassGround';
import { ItemCard } from './components/ItemCard';
import { ItemCardSkeleton } from './components/ItemCardSkeleton';
import { ItemsStatus } from './components/ItemsStatus';
import { ItemsTitle } from './components/ItemsTitle';

type CategoryFilter = 'all' | string;

/* 欄數依寬度固定：<360 1 欄、360 起 2 欄、600 起 3 欄、1024 起 4 欄、1280 起 5 欄 */
const GRID_CLASS =
  'grid grid-cols-1 gap-x-3 gap-y-5 min-[360px]:grid-cols-2 min-[600px]:grid-cols-3 min-[600px]:gap-x-5 min-[600px]:gap-y-7 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10 xl:grid-cols-5';

export default function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') ?? '';
  const isSearchMode = searchQuery.length > 0;

  const characterParam = searchParams.get('character') ?? 'all';
  const characterFilter: CharacterFilter = isCharacterFilter(characterParam)
    ? characterParam
    : 'all';
  const categoryFilter = searchParams.get('category') ?? 'all';
  // 由切換角色帶出的列表，角色印要依序動一次。記下按角色按鈕時的網址參數，
  // 之後參數因為搜尋、清除、切換類別等原因改變，就不再符合，直接開網址時也不會動
  const [cueParams, setCueParams] = useState<string | null>(null);
  const cueCharacterSwitch = cueParams === searchParams.toString();

  const handleCharacterFilter = (key: CharacterFilter) => {
    const next = new URLSearchParams(searchParams);
    key === 'all' ? next.delete('character') : next.set('character', key);
    setCueParams(next.toString());
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 空狀態的「看全部周邊」：搜尋、角色、類別全部清掉，任何組合下按了都一定回到全部周邊
  const handleShowAll = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('search');
      next.delete('character');
      next.delete('category');
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryFilter = (key: CategoryFilter) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      key === 'all' ? next.delete('category') : next.set('category', key);
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useCategories();

  // Browse mode
  const { data: filteredItemIds, isLoading: idsLoading } = useQuery({
    queryKey: ['item-ids', characterFilter],
    queryFn: () => fetchFilteredItemIds(characterFilter),
    staleTime: 5 * 60 * 1000,
    enabled: !isSearchMode && characterFilter !== 'all',
  });

  const browseQuery = useInfiniteQuery<
    ItemsPage,
    Error,
    InfiniteData<ItemsPage>,
    QueryKey,
    PageCursor | null
  >({
    queryKey: ['items', characterFilter, categoryFilter, filteredItemIds ?? null],
    queryFn: ({ pageParam }) =>
      fetchItemsPage({
        itemIds: filteredItemIds ?? null,
        categoryKey: categoryFilter === 'all' ? null : categoryFilter,
        cursor: pageParam,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: !isSearchMode && !idsLoading,
  });

  // Search mode
  const searchQueryResult = useInfiniteQuery<
    ItemsPage,
    Error,
    InfiniteData<ItemsPage>,
    string[],
    PageCursor | null
  >({
    queryKey: ['search', searchQuery],
    queryFn: ({ pageParam }) => fetchSearchPage({ searchQuery, cursor: pageParam }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: isSearchMode,
  });

  const {
    data,
    isLoading: pageLoading,
    isError: pageError,
    isFetching,
    refetch,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = isSearchMode ? searchQueryResult : browseQuery;

  const isInitialLoading = isSearchMode ? pageLoading : idsLoading || pageLoading;
  // 失敗後按「重新載入」時 isLoading 不會變回 true，要另外看 isFetching 才能顯示骨架
  const showSkeleton = isInitialLoading || (pageError && isFetching);
  const items = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data?.pages]);
  const total = data?.pages[0]?.total ?? null;

  // IntersectionObserver 只在進出範圍的那一刻通知；上一頁載完時 sentinel 可能仍在範圍內，
  // 不能只在通知當下決定要不要抓下一頁
  const [isSentinelVisible, setIsSentinelVisible] = useState(false);

  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsSentinelVisible(entry.isIntersecting),
      { rootMargin: '200px' },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      setIsSentinelVisible(false);
    };
  }, []);

  useEffect(() => {
    if (isSentinelVisible && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [isSentinelVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className='min-h-screen bg-surface font-mincho text-ink-1 glass:bg-transparent glass:font-sans'>
      <GlassGround />
      <Header />

      {isSearchMode ? (
        /* 搜尋狀態列：搜尋條件、總數、清除 */
        <div className='sticky top-[calc(3.75rem+env(safe-area-inset-top))] md:top-[calc(4.5rem+env(safe-area-inset-top))] z-20 border-b border-line/70 bg-surface glass:border-white/80 glass:bg-white/50 glass:backdrop-blur-xl glass:backdrop-saturate-200'>
          <div className='mx-auto flex min-w-0 max-w-300 items-center gap-3 py-1 pr-3 pl-5 md:py-2 md:pr-10 md:pl-12'>
            <Search size={14} strokeWidth={1.4} className='shrink-0 text-ink-3' />
            <span className='min-w-0 truncate font-mincho text-[15px] tracking-[.14em] text-ink-1 glass:font-sans glass:tracking-wider'>
              「{searchQuery}」的搜尋結果
            </span>
            <span className='shrink-0 font-sans text-[12px] tracking-[.15em] whitespace-nowrap text-ink-3 tabular-nums glass:tracking-wider'>
              {isInitialLoading ? '—' : total !== null && `${total.toLocaleString()} 件`}
            </span>
            <button
              type='button'
              onClick={() =>
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);
                  next.delete('search');
                  return next;
                })
              }
              className='ml-auto inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 px-2 font-sans text-[12px] tracking-[.15em] text-ink-2 transition-colors glass:tracking-wider hover:text-ink-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-1'
            >
              清除
              <X size={14} strokeWidth={1.4} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <ItemsTitle
            title={categories.find(({ key }) => key === categoryFilter)?.name_tw ?? '全部周邊'}
            character={characterFilter}
            total={total}
            loading={isInitialLoading}
          />
          <FilterBar
            character={characterFilter}
            onCharacterChange={handleCharacterFilter}
            category={categoryFilter}
            onCategoryChange={handleCategoryFilter}
            categories={categories}
            categoriesLoading={categoriesLoading}
            categoriesError={categoriesError}
          />
        </>
      )}

      {/* 商品列表 */}
      <div className='mx-auto max-w-300 px-4 pt-5 pb-14 md:px-12 md:pt-10 md:pb-24'>
        {showSkeleton ? (
          <div className={GRID_CLASS}>
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <ItemCardSkeleton key={i} index={i} />
            ))}
          </div>
        ) : pageError ? (
          <ItemsStatus
            variant='error'
            message='周邊載入失敗了'
            hint='請確認網路連線後再試一次'
            actionLabel='重新載入'
            onAction={() => refetch()}
          />
        ) : items.length === 0 ? (
          <ItemsStatus
            variant='empty'
            message={
              isSearchMode ? `找不到「${searchQuery}」相關的周邊呢⋯` : '目前還沒有這一類的周邊呢⋯'
            }
            hint={isSearchMode ? '換個關鍵字，或回到全部周邊看看' : '換個類別，或回到全部周邊看看'}
            actionLabel='看全部周邊'
            onAction={handleShowAll}
          />
        ) : (
          <>
            {/* 切換角色時重新掛載，即使資料來自快取，角色印的 cue 也會重播 */}
            <div key={characterFilter} className={GRID_CLASS}>
              {items.map((item, i) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  cueIndex={cueCharacterSwitch && i < PAGE_SIZE ? i : undefined}
                />
              ))}
              {isFetchingNextPage &&
                Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <ItemCardSkeleton key={i} index={i} />
                ))}
            </div>
            <div ref={sentinelRef} />
          </>
        )}
      </div>

      <PageFooter />
    </div>
  );
}
