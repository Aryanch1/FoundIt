import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabs, Field, GhostButton, GlassCard, PrimaryButton } from '@/components/ui';
import { appName, appVersion, firebaseConfigured } from '@/lib/config';
import { firebaseStatusMessage } from '@/lib/firebase';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, guest, updateDisplayName, setAvatarData, sendPasswordReset, signOut, history, clearHistory, clearDemoData, showDemoData, items, reuseItem } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [name, setName] = useState(user?.name ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveProfile = async () => {
    setError(null); setMessage(null);
    try {
      if (name.trim() && name.trim() !== user?.name) await updateDisplayName(name.trim());
      setMessage('Saved — your profile above is updated.');
    } catch { setError('Could not save. Try again.'); }
  };
  const pickPhoto = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (result.canceled || !result.assets[0]) return;
    const resized = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width: 256 } }], { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
    if (resized.base64) { await setAvatarData(`data:image/jpeg;base64,${resized.base64}`); setMessage('Profile picture updated — see it above.'); }
  };
  const resetPassword = async () => {
    setError(null); setMessage(null);
    try { await sendPasswordReset(); setMessage('Password reset email sent. Check your inbox.'); }
    catch { setError('Could not send the reset email. Try again.'); }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
        <Text style={styles.title}>Settings</Text>

        {user ? (
          <GlassCard>
            <Text style={type.subtitle}>Your profile</Text>
            {user.photo ? <Image source={{ uri: user.photo }} style={styles.avatar} /> : null}
            <Text style={styles.body}>Signed in as {user.email ?? 'your account'}</Text>
            <Text style={styles.body}>Sign in method: {user.provider === 'google.com' ? 'Google' : user.provider === 'password' ? 'Email and password' : user.provider ?? 'Account'}</Text>
            <Field label="Display name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
            <PrimaryButton label="Save profile" onPress={saveProfile} />
            <View style={styles.gap} />
            <GhostButton label="Change profile picture" onPress={pickPhoto} />
            {user.provider === 'password' ? (<><View style={styles.gap} /><GhostButton label="Send password reset email" onPress={resetPassword} /></>) : null}
            <View style={styles.gap} />
            <GhostButton label="Sign out" onPress={() => { void signOut(); }} />
          </GlassCard>
        ) : (
          <GlassCard>
            <Text style={type.subtitle}>{guest ? 'You are browsing as a guest' : 'Your account'}</Text>
            <Text style={styles.body}>{firebaseConfigured ? 'Sign in to sync your reports across devices.' : firebaseStatusMessage()}</Text>
            <View style={styles.gap} />
            <PrimaryButton label="Go to sign in" onPress={() => router.replace('/welcome')} />
          </GlassCard>
        )}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Demo data</Text>
          <Text style={styles.body}>The seeded demo board items (a navy umbrella, a black wallet, house keys and more) are labelled DEMO. Clear them to see only your own reports.</Text>
          {showDemoData ? <><View style={styles.gap} /><GhostButton label="Clear demo data" onPress={() => { clearDemoData(); setMessage('Demo data cleared. The board no longer shows it.'); }} /></> : <Text style={styles.body}>Demo data is cleared.</Text>}
        </GlassCard>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>History</Text>
          {history.length === 0 ? <Text style={styles.body}>No history yet. Past reports you reuse will appear here.</Text> : history.map((h) => (
            <View key={h.id} style={styles.histRow}>
              <Text style={styles.body}>{h.title}</Text>
              {h.itemId && items.some((e) => e.id === h.itemId) ? <Text onPress={() => { reuseItem(h.itemId as string); router.replace('/matches'); }} style={styles.reuse}>Reuse</Text> : null}
            </View>
          ))}
          <View style={styles.gap} />
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setMessage('History cleared.'); }} />
        </GlassCard>

        <View style={styles.gap} />
        <GlassCard>
          <Text style={type.subtitle}>Help and about</Text>
          <Text style={styles.body}>{appName} version {appVersion}. The community lost and found board: report, browse, match and reunite, all in one place.</Text>
          <View style={styles.gap} />
          <GhostButton label="Help" onPress={() => router.push('/help')} />
        </GlassCard>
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
  gap: { height: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginTop: 10 },
  message: { ...type.bodyStrong, color: palette.teal, marginTop: 12 },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 44 },
  reuse: { ...type.bodyStrong, color: palette.teal },
});
