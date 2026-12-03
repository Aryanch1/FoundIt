import { Platform } from 'react-native';

import { API_BASE, API_BASE_DEFAULT, backendUrl } from './config';
import { matchesFor, writePostDemo } from './matching';
import type { BoardItem, MatchResult } from './types';

/**
 * FoundIt AI client. The Java backend serves POST /api/match and
 * POST /api/write and returns the same shapes as the on-device demo
 * logic in lib/matching.ts. When it does not answer — no deployment
 * yet, no key, no network — the call falls back to the demo logic and
 * the result is labelled DEMO, so matching always works and demo
 * output is never presented as live. No API key lives in app code.
 */

function baseUrl(): string {
  if (API_BASE) return API_BASE;
  if (Platform.OS === 'web') return '';
  return API_BASE_DEFAULT;
}

export function backendConfigured(): boolean {
  return backendUrl.trim().length > 0 || Platform.OS !== 'web';
}

async function postJson(path: string, body: unknown, timeoutMs = 12000): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface MatchOutcome { matches: MatchResult[]; source: 'live' | 'demo'; }

export async function fetchMatches(item: BoardItem, board: BoardItem[]): Promise<MatchOutcome> {
  const data = (await postJson('/api/match', { item, candidates: board })) as
    | { matches?: { itemId: string; score: number; reasons: string[] }[]; source?: string }
    | null;
  if (data && Array.isArray(data.matches)) {
    const byId = new Map(board.map((b) => [b.id, b]));
    const matches = data.matches
      .map((m) => { const found = byId.get(m.itemId); return found ? { item: found, score: m.score, reasons: m.reasons ?? [] } : null; })
      .filter((m): m is MatchResult => m !== null);
    return { matches, source: 'live' };
  }
  return { matches: matchesFor(item, board), source: 'demo' };
}

export async function writePost(item: BoardItem): Promise<{ text: string; source: 'live' | 'demo' }> {
  const data = (await postJson('/api/write', item)) as { text?: string; source?: string } | null;
  if (data && typeof data.text === 'string' && data.text.length > 10) {
    return { text: data.text, source: 'live' };
  }
  return writePostDemo(item);
}
