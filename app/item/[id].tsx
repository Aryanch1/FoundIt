import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BouncingDots, BottomTabs, DemoBadge, GhostButton, GlassCard, KindBadge, LiveBadge, PrimaryButton, ScorePill } from '@/components/ui';
import { writePost } from '@/lib/ai';
import { matchesFor } from '@/lib/matching';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { categoryIcon, categoryLabel } from '@/lib/types';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, markReunited, deleteItem } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const item = items.find((i) => i.id === id);
  const matches = useMemo(() => (item ? matchesFor(item, items) : []), [item, items]);
  const [post, setPost] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!item) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.title}>Item not found</Text>
          <GlassCard>
            <Text style={styles.body}>This item is no longer on the board. It may have been removed or reunited with its owner.</Text>
            <View style={styles.gap} />
            <PrimaryButton label="Back to the board" onPress={() => router.replace('/')} />
          </GlassCard>
        </ScrollView>
        <BottomTabs current="/" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
        <Pressable onPress={() => router.replace('/')} accessibilityRole="button" style={styles.backBtn}>
          <Text style={styles.backText}>Back to the board</Text>
        </Pressable>
        <View style={styles.tileRow}>
          <View style={styles.tile}>
            <MaterialCommunityIcons name={categoryIcon(item.category) as keyof typeof MaterialCommunityIcons.glyphMap} size={34} color={palette.teal} />
          </View>
          <View style={{ gap: 6 }}>
            <KindBadge kind={item.kind} />
            {item.isDemo ? <DemoBadge /> : null}
          </View>
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.meta}>{categoryLabel(item.category)} · {item.colour} · {item.place} · {item.date}</Text>
        <Text style={styles.meta}>Status: {item.status === 'reunited' ? 'Reunited with its owner' : 'Still open'}</Text>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>About this item</Text>
          <Text style={styles.body}>{item.description}</Text>
          <Text style={styles.body}>How to reach the poster: {item.contactHint}</Text>
        </GlassCard>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Shareable post</Text>
          <Text style={styles.body}>A clear post written from these details, ready to share anywhere.</Text>
          <View style={styles.gap} />
          {busy ? <BouncingDots /> : <GhostButton label="Write the post" onPress={() => { setBusy(true); void writePost(item).then((r) => { setPost(r); setBusy(false); }); }} />}
          {post ? (
            <View style={{ marginTop: 12 }}>
              {post.source === 'live' ? <LiveBadge /> : <DemoBadge />}
              <Text style={styles.postText}>{post.text}</Text>
            </View>
          ) : null}
        </GlassCard>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Possible matches</Text>
          {matches.length === 0 ? (
            <Text style={styles.body}>No likely match on the board yet. Check back, the board changes every day.</Text>
          ) : matches.map((m) => (
            <Pressable key={m.item.id} onPress={() => router.push(`/item/${m.item.id}` as never)} accessibilityRole="button" style={styles.matchRow}>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{m.item.title}</Text>
                <Text style={styles.body}>{m.reasons.join(' · ')}</Text>
              </View>
              <ScorePill score={m.score} />
            </Pressable>
          ))}
        </GlassCard>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Staying safe</Text>
          <Text style={styles.body}>Meet in a public place, never share a home address, and verify ownership before handing anything over: ask for a detail that is not in the public post.</Text>
          {item.mine && item.status === 'open' ? (
            <>
              <View style={styles.gap} />
              <PrimaryButton label="Mark as reunited" onPress={() => { markReunited(item.id); setMessage('Marked as reunited. Thank you for helping it home.'); }} />
              <View style={styles.gap} />
              <GhostButton label="Remove my report" onPress={() => { deleteItem(item.id); router.replace('/'); }} />
            </>
          ) : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </GlassCard>
      </ScrollView>
      <BottomTabs current="/" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  title: { fontFamily: 'Outfit_800ExtraBold', fontSize: 30, lineHeight: 36, color: palette.tealDeep, marginTop: 12 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  meta: { ...type.body, color: palette.inkLight, marginTop: 6 },
  postText: { ...type.body, color: palette.ink, marginTop: 10 },
  gap: { height: 12 },
  tileRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  tile: { width: 72, height: 72, borderRadius: 22, backgroundColor: palette.tealSoft, alignItems: 'center', justifyContent: 'center' },
  backBtn: { minHeight: 44, justifyContent: 'center' },
  backText: { ...type.bodyStrong, color: palette.teal },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 6 },
  message: { ...type.bodyStrong, color: palette.teal, marginTop: 12 },
});
