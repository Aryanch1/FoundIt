import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BouncingDots, BottomTabs, Chip, DemoBadge, Field, GhostButton, GlassCard, LiveBadge, PrimaryButton } from '@/components/ui';
import { writePost } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { CATEGORIES, COLOURS, todayIso, type Category, type ItemKind } from '@/lib/types';

export default function ReportScreen() {
  const router = useRouter();
  const { addItem } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [kind, setKind] = useState<ItemKind>('lost');
  const [category, setCategory] = useState<Category>('keys');
  const [colour, setColour] = useState<string>('black');
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [date, setDate] = useState(todayIso());
  const [description, setDescription] = useState('');
  const [contactHint, setContactHint] = useState('Reply on this board');
  const [post, setPost] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const draft = () => ({
    kind, category, colour, title: title.trim() || `${colour} ${category}`, place: place.trim(),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date.trim()) ? date.trim() : todayIso(),
    description: description.trim(), contactHint: contactHint.trim() || 'Reply on this board',
  });

  const helpWrite = async () => {
    setBusy(true); setError(null);
    try {
      const d = draft();
      const result = await writePost({ ...d, id: 'draft', status: 'open', isDemo: false, mine: true });
      setPost(result);
      if (!title.trim()) setTitle(d.title);
      if (!description.trim()) setDescription(result.text.split('\n\n')[1] ?? description);
    } finally { setBusy(false); }
  };

  const save = () => {
    const d = draft();
    if (!d.place) { setError('Add the place where it was lost or found — matching needs it.'); return; }
    if (!d.description) { setError('Add a short description. One detail only the owner would know helps prove ownership.'); return; }
    const item = addItem(d);
    setSavedId(item.id);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
        <Text style={styles.title}>Report an item</Text>
        <Text style={styles.body}>Selections start fresh each visit. Your reports are saved to your history in Settings.</Text>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Lost or found?</Text>
          <View style={styles.chipRow}>
            <Chip label="I lost it" selected={kind === 'lost'} onPress={() => setKind('lost')} />
            <Chip label="I found it" selected={kind === 'found'} onPress={() => setKind('found')} />
          </View>
          <Text style={type.subtitle}>Category</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((c) => (<Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />))}
          </View>
          <Text style={type.subtitle}>Colour</Text>
          <View style={styles.chipRow}>
            {COLOURS.map((c) => (<Chip key={c} label={c} selected={colour === c} onPress={() => setColour(c)} />))}
          </View>
          <Field label="Title" placeholder="Black wallet, cards inside" value={title} onChangeText={setTitle} autoCapitalize="sentences" />
          <Field label="Place" placeholder="Glassboro Library" value={place} onChangeText={setPlace} autoCapitalize="words" />
          <Field label="Date (yyyy-mm-dd)" placeholder={todayIso()} value={date} onChangeText={setDate} />
          <Field label="Description" placeholder="What it looks like, and one detail only the owner would know" value={description} onChangeText={setDescription} multiline autoCapitalize="sentences" />
          <Field label="How to reach you" placeholder="Reply on this board" value={contactHint} onChangeText={setContactHint} autoCapitalize="sentences" />
          <Text style={styles.safety}>Safety: meet in a public place, never share a home address, and verify ownership before handing anything over.</Text>
        </GlassCard>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Write my post for me</Text>
          <Text style={styles.body}>A clear, shareable post written from the details above.</Text>
          <View style={styles.gap} />
          {busy ? <BouncingDots /> : <GhostButton label="Write my post" onPress={() => { void helpWrite(); }} />}
          {post ? (
            <View style={{ marginTop: 12 }}>
              {post.source === 'live' ? <LiveBadge /> : <DemoBadge />}
              <Text style={styles.postText}>{post.text}</Text>
            </View>
          ) : null}
        </GlassCard>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.gap} />
        {savedId ? (
          <>
            <Text style={styles.message}>Saved to the board. Now check whether its other half is already there.</Text>
            <View style={styles.gap} />
            <PrimaryButton label="See matches" onPress={() => router.push('/matches')} />
            <View style={styles.gap} />
            <GhostButton label="Open my report" onPress={() => router.push(`/item/${savedId}` as never)} />
          </>
        ) : (
          <PrimaryButton label="Post to the board" onPress={save} />
        )}
      </ScrollView>
      <BottomTabs current="/report" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  title: { fontFamily: 'Outfit_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.tealDeep, marginBottom: 8 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  safety: { ...type.body, color: palette.amberDeep, marginTop: 4 },
  postText: { ...type.body, color: palette.ink, marginTop: 10 },
  gap: { height: 12 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, marginBottom: 10 },
  message: { ...type.bodyStrong, color: palette.teal, marginTop: 12 },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
});
