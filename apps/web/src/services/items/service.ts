import { supabase } from '@/lib/supabase';
import type { Item, ItemDetail, ItemsPage, PageCursor } from './types';

export const PAGE_SIZE = 20;

type CharacterFilter = 'all' | 'giyu' | 'shinobu' | 'both';

/**
 * 排序為 release_date DESC NULLS LAST, display_order ASC, id ASC，cursor 條件要跟它一致。
 * PostgREST 的 NULL 只能用 .is.null 比對，所以有沒有發售日要分兩段寫：
 *   有：release_date < d OR (release_date = d AND (display_order, id) 在後面) OR release_date IS NULL
 *   沒有：release_date IS NULL AND (display_order, id) 在後面
 */
const cursorFilter = ({ releaseDate, displayOrder, id }: PageCursor): string => {
  const afterInGroup = `or(display_order.gt.${displayOrder},and(display_order.eq.${displayOrder},id.gt.${id}))`;
  if (releaseDate === null) return `and(release_date.is.null,${afterInGroup})`;
  return `release_date.lt.${releaseDate},and(release_date.eq.${releaseDate},${afterInGroup}),release_date.is.null`;
};

const toCursor = (item: Item): PageCursor => ({
  releaseDate: item.release_date,
  displayOrder: item.display_order,
  id: item.id,
});

/**
 * 總數只在第一頁查：之後的頁帶 cursor 條件，count 會變成「cursor 之後剩幾筆」而不是總數。
 * count 由 PostgREST 從 content-range header 回傳，不受 limit 影響。
 */
const totalCountOption = (cursor: PageCursor | null): { count: 'exact' } | undefined =>
  cursor === null ? { count: 'exact' } : undefined;

/**
 * 依角色篩選取得 item IDs（用於 infinite query 的前置查詢）
 * 回傳 null 代表不需過濾（all）
 */
export const fetchFilteredItemIds = async (
  characterFilter: CharacterFilter,
): Promise<string[] | null> => {
  if (characterFilter === 'all') return null;

  if (characterFilter === 'both') {
    const [{ data: giyuRows }, { data: shinobuRows }] = await Promise.all([
      supabase
        .from('item_characters')
        .select('item_id, characters!inner(slug)')
        .eq('characters.slug', 'giyu'),
      supabase
        .from('item_characters')
        .select('item_id, characters!inner(slug)')
        .eq('characters.slug', 'shinobu'),
    ]);

    const giyuIds = new Set((giyuRows ?? []).map((r) => r.item_id));
    const shinobuIds = new Set((shinobuRows ?? []).map((r) => r.item_id));
    return [...giyuIds].filter((id) => shinobuIds.has(id));
  }

  const { data, error } = await supabase
    .from('item_characters')
    .select('item_id, characters!inner(slug)')
    .eq('characters.slug', characterFilter);

  if (error) throw error;

  return (data ?? []).map((r) => r.item_id);
};

/**
 * 分頁查詢商品（cursor pagination）
 */
export const fetchItemsPage = async ({
  itemIds = null,
  categoryKey = null,
  cursor = null,
}: {
  itemIds?: string[] | null;
  categoryKey?: string | null;
  cursor?: PageCursor | null;
}): Promise<ItemsPage> => {
  // categories.cover_item_id 也是指向 items 的 FK，兩表之間有兩條關聯：
  // 從 items embed categories 要指定 items_category_id_fkey，否則 PostgREST 回 PGRST201
  // !inner 使用 INNER JOIN，確保 .eq() 能過濾 items 本身；
  // 不加 !inner 是 LEFT JOIN，filter 只作用在 embed 資料，不過濾 parent rows
  const categoriesJoin =
    categoryKey !== null
      ? 'categories!items_category_id_fkey!inner(*)'
      : 'categories!items_category_id_fkey(*)';

  let query = supabase
    .from('items')
    .select(
      `*, item_characters(characters(*)), ${categoriesJoin}, series(*)`,
      totalCountOption(cursor),
    )
    .eq('is_active', true)
    .order('release_date', { ascending: false, nullsFirst: false })
    .order('display_order', { ascending: true })
    .order('id', { ascending: true })
    .limit(PAGE_SIZE + 1);

  if (itemIds !== null) {
    query = query.in('id', itemIds.length > 0 ? itemIds : ['']);
  }

  if (categoryKey !== null) {
    query = query.eq('categories.key', categoryKey);
  }

  if (cursor !== null) {
    query = query.or(cursorFilter(cursor));
  }

  const { data, error, count } = await query;

  if (error) throw error;

  const rows = (data as ItemDetail[]) ?? [];
  const hasNextPage = rows.length > PAGE_SIZE;
  const items = hasNextPage ? rows.slice(0, PAGE_SIZE) : rows;
  const last = items[items.length - 1];

  return {
    items,
    nextCursor: hasNextPage && last ? toCursor(last) : null,
    total: count,
  };
};

/**
 * 搜尋商品（cursor pagination）
 *
 * buildSearchQuery 內部會呼叫兩次 .or()，產生兩個獨立的 or= URL param。
 * PostgREST 對多個頂層 filter 條件一律以 AND 組合，實際 SQL 為：
 *   WHERE (name_jp ILIKE '%q%' OR name_tw ILIKE '%q%')              ← 搜尋條件
 *     AND (cursorFilter 的條件)                                        ← cursor
 */

const buildSearchQuery = <Q extends { or(filters: string): Q }>(
  query: Q,
  { searchTerm, cursor }: { searchTerm: string; cursor: PageCursor | null },
) => {
  let q = query.or(`name_jp.ilike.%${searchTerm}%,name_tw.ilike.%${searchTerm}%`);
  if (cursor !== null) {
    q = q.or(cursorFilter(cursor));
  }
  return q;
};

export const fetchSearchPage = async ({
  searchQuery,
  cursor = null,
}: {
  searchQuery: string;
  cursor?: PageCursor | null;
}): Promise<ItemsPage> => {
  const baseQuery = supabase
    .from('items')
    .select(
      '*, item_characters(characters(*)), categories!items_category_id_fkey(*), series(*)',
      totalCountOption(cursor),
    )
    .eq('is_active', true)
    .order('release_date', { ascending: false, nullsFirst: false })
    .order('display_order', { ascending: true })
    .order('id', { ascending: true })
    .limit(PAGE_SIZE + 1);

  const { data, error, count } = await buildSearchQuery(baseQuery, {
    searchTerm: searchQuery,
    cursor,
  });

  if (error) throw error;

  const rows = (data as ItemDetail[]) ?? [];
  const hasNextPage = rows.length > PAGE_SIZE;
  const items = hasNextPage ? rows.slice(0, PAGE_SIZE) : rows;
  const last = items[items.length - 1];

  return {
    items,
    nextCursor: hasNextPage && last ? toCursor(last) : null,
    total: count,
  };
};

/**
 * 取得單一商品（用 slug）
 */
export const fetchItemBySlug = async (slug: string): Promise<ItemDetail | null> => {
  const { data, error } = await supabase
    .from('items')
    .select(
      `
        *,
       item_characters(
         characters(*)
        ),
        categories!items_category_id_fkey(*),
        series(*)
      `,
    )
    .eq('slug', slug)
    .single();

  if (error) throw error;

  return data;
};

/**
 * 取得商品所有圖片（不含封面）
 */
export const fetchItemImages = async (itemId: string) => {
  const { data, error } = await supabase
    .from('item_images')
    .select('*')
    .eq('item_id', itemId)
    .order('display_order', { ascending: true });

  if (error) throw error;

  return data ?? [];
};
