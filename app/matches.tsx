import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BouncingDots, BottomTabs, DemoBadge, GlassCard, LiveBadge, ScorePill } from '@/components/ui';
import { fetchMatches, type MatchOutcome } from '@/lib/ai';
import { matchesFor } from '@/lib/matching';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';

export default function MatchesScreen() {
  const { items } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const mine = useMemo(() => items.filter((i) => i.mine && i.status === 'open'), [items]);
  const [outcomes, setOutcomes] = useState<Record<string, MatchOutcome>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    void (async () => {
      if (mine.length === 0) return;
      setLoading(true);
      const next: Record<string, MatchOutcome> = {};
      for (const item of mine) {
        next[item.id] = await fetchMatches(item, items);
      }
      if (alive) { setOutcomes(next); setLoading(false); }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine.length, items.length]);

  const anyLive = Object.values(outcomes).some((o) => o.source === 'live');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
        <Text style={styles.title}>Matches</Text>
        <Text style={styles.body}>Likely matches for your reports, scored on category, colour, place and date.</Text>
        <View style={{ marginTop: 10 }}>{anyLive ? <LiveBadge /> : <DemoBadge />}</View>
        {loading ? <BouncingDots /> : null}
        <View style={styles.gap} />
        {mine.length === 0 ? (
          <GlassCard>
            <Text style={type.subtitle}>No reports of yours yet</Text>
            <Text style={styles.body}>Report a lost or found item first. When its other half appears on the board, it will show up here with a match score.</Text>
          </GlassCard>
        ) : mine.map((item) => {
          const outcome = outcomes[item.id] ?? { matches: matchesFor(item, items), source: 'demo' as const };
          return (
            <View key={item.id} style={{ marginBottom: 12 }}>
              <GlassCard>
                <Text style={type.subtitle}>{item.kind === 'lost' ? 'Lost' : 'Found'}: {item.title}</Text>
                {outcome.matches.length === 0 ? (
                  <Text style={styles.body}>No matches yet. The board is checked again every time it changes, so keep the report posted.</Text>
                ) : outcome.matches.map((m) => (
                  <Pressable key={m.item.id} onPress={() => router.push(`/item/${m.item.id}` as never)} accessibilityRole="button" style={styles.matchRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={type.bodyStrong}>{m.item.title}</Text>
                      <Text style={styles.body}>{m.reasons.join(' · ')}</Text>
                    </View>
                    <ScorePill score={m.score} />
                  </Pressable>
                ))}
              </GlassCard>
            </View>
          );
        })}
        <GlassCard>
          <Text style={type.subtitle}>Staying safe</Text>
          <Text style={styles.body}>Meet in a public place, never share a home address, and verify ownership before handing anything over: ask for a detail that is not in the public post.</Text>
        </GlassCard>
      </ScrollView>
      <BottomTabs current="/matches" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  title: { fontFamily: 'Outfit_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.tealDeep, marginBottom: 8 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  gap: { height: 12 },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 6 },
});
