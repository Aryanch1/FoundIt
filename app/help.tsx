import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabs, GhostButton, GlassCard } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';

const QA: { q: string; a: string }[] = [
  { q: 'How does the board work?', a: 'Anyone can browse lost and found reports by category, colour and place. Use the search box and the category chips on the Board to narrow the list, then open an item to see its details and its possible matches.' },
  { q: 'How does matching work?', a: 'Every report is scored against the opposite kind (lost against found) on four signals: same category, same colour, same or nearby place, and a close date. The Matches screen shows the score and the reasons for each match.' },
  { q: 'What does DEMO mean?', a: 'Posts and matches labelled DEMO were made on your device by the built in demo matcher and writer. When the live service is configured, they are labelled LIVE AI instead. The app never presents demo output as live.' },
  { q: 'How do I stay safe?', a: 'Meet in a public place, never share a home address, and verify ownership before handing anything over: ask for a detail that is not in the public post, like a scratch, a sticker, or the name on a card.' },
  { q: 'Do my selections carry over?', a: 'No. The Report form starts fresh every visit, while your history of past reports is saved in Settings for one tap reuse. You can clear history there at any time.' },
  { q: 'Is my data private?', a: 'Reports stay on your device. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
];

export default function HelpScreen() {
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
        <Text style={styles.title}>Help</Text>
        {QA.map((item) => (
          <View key={item.q} style={{ marginBottom: 12 }}>
            <GlassCard>
              <Text style={type.subtitle}>{item.q}</Text>
              <Text style={styles.body}>{item.a}</Text>
            </GlassCard>
          </View>
        ))}
        <GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} />
      </ScrollView>
      <BottomTabs current="/settings" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  title: { fontFamily: 'Outfit_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.teal, marginBottom: 16 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
});
