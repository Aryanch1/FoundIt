/** FoundIt types — board items, matches, history, profile. */
export type ItemKind = 'lost' | 'found';
export type Category = 'keys' | 'wallet' | 'umbrella' | 'bottle' | 'earbuds' | 'idcard' | 'other';
export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: 'keys', label: 'Keys', icon: 'key-variant' },
  { id: 'wallet', label: 'Wallet', icon: 'wallet' },
  { id: 'umbrella', label: 'Umbrella', icon: 'umbrella' },
  { id: 'bottle', label: 'Water bottle', icon: 'bottle-soda' },
  { id: 'earbuds', label: 'Earbuds case', icon: 'headphones' },
  { id: 'idcard', label: 'ID card', icon: 'card-account-details' },
  { id: 'other', label: 'Other', icon: 'shape' },
];
export const COLOURS = ['black', 'navy', 'brown', 'red', 'orange', 'blue', 'green', 'grey', 'white', 'silver', 'other'] as const;
export type Colour = (typeof COLOURS)[number];
export interface BoardItem {
  id: string;
  kind: ItemKind;
  category: Category;
  colour: string;
  title: string;
  place: string;
  date: string; // ISO yyyy-mm-dd
  description: string;
  contactHint: string;
  status: 'open' | 'reunited';
  isDemo: boolean;
  mine: boolean;
}
export interface MatchResult {
  item: BoardItem;
  score: number; // 0..100
  reasons: string[];
}
export interface HistoryEntry { id: string; at: number; title: string; itemId: string | null; }
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export function toIso(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function todayIso(): string { return toIso(new Date()); }
export function dayDiff(aIso: string, bIso: string): number {
  const a = new Date(`${aIso}T00:00:00`); const b = new Date(`${bIso}T00:00:00`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 999;
  return Math.abs(Math.round((a.getTime() - b.getTime()) / 86400000));
}
export function categoryLabel(c: Category): string { return CATEGORIES.find((x) => x.id === c)?.label ?? 'Other'; }
export function categoryIcon(c: Category): string { return CATEGORIES.find((x) => x.id === c)?.icon ?? 'shape'; }
