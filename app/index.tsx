import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Beacon, BottomTabs, Chip, DemoBadge, GlassCard, KindBadge, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { CATEGORIES, categoryIcon, categoryLabel, type BoardItem, type Category } from '@/lib/types';

function ItemCard({ item, onPress }: { item: BoardItem; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <GlassCard>
        <View style={styles.cardRow}>
          <View style={styles.tile}>
            <MaterialCommunityIcons name={categoryIcon(item.category) as keyof typeof MaterialCommunityIcons.glyphMap} size={26} color={palette.teal} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.rowBetween}>
              <Text style={type.subtitle}>{item.title}</Text>
              {item.isDemo ? <DemoBadge /> : null}
            </View>
            <Text style={styles.meta}>{categoryLabel(item.category)} · {item.colour} · {item.place}</Text>
            <Text style={styles.meta}>{item.date}{item.status === 'reunited' ? ' · Reunited' : ''}</Text>
            <View style={{ marginTop: 6 }}><KindBadge kind={item.kind} /></View>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

export default function BoardScreen() {
  const { items } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [kind, setKind] = useState<'all' | 'lost' | 'found'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };

  const lostCount = items.filter((i) => i.kind === 'lost' && i.status === 'open').length;
  const foundCount = items.filter((i) => i.kind === 'found' && i.status === 'open').length;
  const reunitedCount = items.filter((i) => i.status === 'reunited').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (category !== 'all' && i.category !== category) return false;
      if (kind !== 'all' && i.kind !== kind) return false;
      if (!q) return true;
      return `${i.title} ${i.place} ${i.colour} ${categoryLabel(i.category)} ${i.description}`.toLowerCase().includes(q);
    });
  }, [items, query, category, kind]);

  const list = (
    <View style={{ gap: 12 }}>
      {filtered.length === 0 ? (
        <GlassCard>
          <Text style={type.subtitle}>Nothing on the board matches yet</Text>
          <Text style={styles.meta}>Try a different search or category, or report the item yourself so neighbours can match it.</Text>
          <View style={{ marginTop: 12 }}><PrimaryButton label="Report an item" onPress={() => router.push('/report')} /></View>
        </GlassCard>
      ) : filtered.map((item) => (
        <ItemCard key={item.id} item={item} onPress={() => router.push(`/item/${item.id}` as never)} />
      ))}
    </View>
  );

  const hero = (
    <View>
      <Text style={styles.kicker}>THE COMMUNITY BOARD</Text>
      <Text style={[r.display, styles.headline]}>Lost it? Found it?</Text>
      <Text style={styles.intro}>Search the board, or report an item and let the matcher look for its other half.</Text>
      <View style={styles.searchWrap}>
        <MaterialCommunityIcons name="magnify" size={22} color={palette.teal} />
        <TextInput
          style={styles.search}
          placeholder="Search items, places, colours"
          placeholderTextColor={palette.muted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>
      <View style={styles.countsRow}>
        <View style={styles.countBox}><Text style={styles.bigNumber}>{lostCount}</Text><Text style={styles.countLabel}>LOST</Text></View>
        <View style={styles.countBox}><Text style={styles.bigNumber}>{foundCount}</Text><Text style={styles.countLabel}>FOUND</Text></View>
        <View style={styles.countBox}><Text style={styles.bigNumber}>{reunitedCount}</Text><Text style={styles.countLabel}>REUNITED</Text></View>
      </View>
      <View style={styles.chipRow}>
        <Chip label="All" selected={category === 'all'} onPress={() => setCategory('all')} />
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
        ))}
      </View>
      <View style={styles.chipRow}>
        <Chip label="Lost and found" selected={kind === 'all'} onPress={() => setKind('all')} />
        <Chip label="Lost only" selected={kind === 'lost'} onPress={() => setKind('lost')} />
        <Chip label="Found only" selected={kind === 'found'} onPress={() => setKind('found')} />
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.teal} />}
      >
        <View style={styles.refreshRow}><Beacon active={refreshing} /><Pressable onPress={onRefresh} accessibilityRole="button" style={styles.refreshBtn}><Text style={styles.refreshText}>Refresh</Text></Pressable></View>
        {r.twoPane ? (
          <View style={styles.twoPane}><View style={styles.paneLeft}>{hero}</View><View style={styles.paneRight}>{list}</View></View>
        ) : (<View style={{ gap: spacing.lg }}>{hero}{list}</View>)}
      </ScrollView>
      <BottomTabs current="/" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  kicker: { ...type.label, color: palette.amberDeep, marginBottom: 8 },
  headline: { color: palette.tealDeep },
  intro: { ...type.body, color: palette.body, marginTop: 8 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: palette.surface, borderRadius: 24, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 16, paddingVertical: 6, marginTop: 16, minHeight: 52 },
  search: { flex: 1, fontSize: 16, color: palette.ink, minHeight: 44 },
  countsRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  countBox: { flex: 1, backgroundColor: palette.tealPale, borderRadius: 20, paddingVertical: 12, alignItems: 'center' },
  bigNumber: { fontFamily: 'Outfit_800ExtraBold', fontSize: 30, lineHeight: 34, color: palette.tealDeep },
  countLabel: { ...type.label, color: palette.inkLight },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  cardRow: { flexDirection: 'row', gap: 14 },
  tile: { width: 56, height: 56, borderRadius: 18, backgroundColor: palette.tealSoft, alignItems: 'center', justifyContent: 'center' },
  meta: { ...type.body, color: palette.inkLight, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  twoPane: { flexDirection: 'row', gap: 28 },
  paneLeft: { flex: 1, paddingRight: 12 },
  paneRight: { flex: 1 },
  refreshRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  refreshBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  refreshText: { ...type.caption, color: palette.teal },
});
