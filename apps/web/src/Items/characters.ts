import type { SealCharacter } from './components/CharacterSeal';

/** 列表頁的角色篩選值，同時是網址參數 ?character= 的值 */
export type CharacterFilter = 'all' | SealCharacter;

export const CHARACTER_FILTERS: { key: CharacterFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'giyu', label: '義勇' },
  { key: 'shinobu', label: '忍' },
  { key: 'both', label: '共同' },
];

export const isCharacterFilter = (value: string): value is CharacterFilter =>
  CHARACTER_FILTERS.some(({ key }) => key === value);

/** 卡片角色印旁的短名 */
export const SHORT_NAME: Record<SealCharacter, string> = {
  giyu: '義勇',
  shinobu: '忍',
  both: '義忍',
};

/** 標題區角色行的全名；姓名之間的空白是排版用 */
export const FULL_NAME: Record<SealCharacter, string> = {
  giyu: '冨岡 義勇',
  shinobu: '胡蝶 忍',
  both: '冨岡 義勇　×　胡蝶 忍',
};

export const INK_CLASS: Record<SealCharacter, string> = {
  giyu: 'text-giyu-ink',
  shinobu: 'text-shinobu-ink',
  both: 'text-both-ink',
};
