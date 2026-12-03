import Constants from 'expo-constants';
/**
 * FoundIt runtime config. The Java backend serves POST /api/match and
 * POST /api/write. On web the app calls the same-origin /api path; on
 * native, EXPO_PUBLIC_API_URL is the deployed origin. When no backend
 * answers, the app falls back to its on-device demo matcher and writer
 * (lib/matching.ts) and labels the result DEMO. No key ever lives in
 * app code; any key is server-side only.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const API_BASE_DEFAULT = 'http://localhost:8080';
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const aiMode: 'live' | 'demo' = 'demo';
export const appName: string = Constants.expoConfig?.name ?? 'FoundIt';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
export const figmaUrl = 'https://www.figma.com/design/uSS4ajL5rH170ddbv3E8Hu';
