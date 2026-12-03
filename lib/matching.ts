import type { BoardItem, MatchResult } from './types';
import { categoryLabel, dayDiff } from './types';

/**
 * On-device demo matching and writing. Deterministic and honest: a
 * candidate scores on exactly four signals — same category (40),
 * same colour (25), same or nearby place (20), close date (up to 15).
 * The output shape matches the Java backend (POST /api/match and
 * POST /api/write) so the app can swap DEMO for LIVE without changing
 * any screen. Nothing is invented beyond the details given.
 */

export function scoreMatch(a: BoardItem, b: BoardItem): MatchResult | null {
  if (a.kind === b.kind) return null; // lost only matches found and vice versa
  if (a.id === b.id) return null;
  if (a.status !== 'open' || b.status !== 'open') return null;
  const reasons: string[] = [];
  let score = 0;
  if (a.category === b.category) { score += 40; reasons.push(`Same category: ${categoryLabel(a.category)}`); }
  if (a.colour.trim().toLowerCase() === b.colour.trim().toLowerCase()) { score += 25; reasons.push(`Same colour: ${a.colour}`); }
  const pa = a.place.trim().toLowerCase(); const pb = b.place.trim().toLowerCase();
  if (pa && pb && (pa === pb || pa.includes(pb) || pb.includes(pa))) { score += 20; reasons.push(`Same place: ${a.place}`); }
  else if (pa && pb) {
    const wa = new Set(pa.split(/[^a-z0-9]+/).filter((w) => w.length > 3));
    if (pb.split(/[^a-z0-9]+/).some((w) => wa.has(w))) { score += 10; reasons.push('Places share a word'); }
  }
  const days = dayDiff(a.date, b.date);
  if (days === 0) { score += 15; reasons.push('Same day'); }
  else if (days <= 2) { score += 12; reasons.push(`${days} day${days === 1 ? '' : 's'} apart`); }
  else if (days <= 7) { score += 7; reasons.push(`${days} days apart`); }
  if (score === 0) return null;
  return { item: b, score, reasons };
}

/** All scored matches for one item against a board, best first. */
export function matchesFor(item: BoardItem, board: BoardItem[]): MatchResult[] {
  return board
    .map((other) => scoreMatch(item, other))
    .filter((m): m is MatchResult => m !== null)
    .sort((x, y) => y.score - x.score);
}

/** Write a clear, shareable post for an item from exactly its details. */
export function writePostDemo(item: BoardItem): { text: string; source: 'demo' } {
  const what = `${item.colour} ${categoryLabel(item.category).toLowerCase()}`;
  const head = item.kind === 'lost' ? `Lost: ${what}` : `Found: ${what}`;
  const body = item.kind === 'lost'
    ? `I lost my ${what} near ${item.place} on ${item.date}. ${item.description}`
    : `I found a ${what} near ${item.place} on ${item.date}. ${item.description} Tell me one detail only the owner would know and I will hand it over.`;
  const tail = 'Please meet in a public place to hand it over. Never share a home address.';
  return { text: `${head}\n\n${body}\n\n${tail}`, source: 'demo' };
}
