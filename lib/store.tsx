import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { firebaseConfigured } from './config';
import { seedItems } from './data';
import {
  auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User,
} from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import type { BoardItem, HistoryEntry } from './types';

const ITEMS_KEY = 'foundit:items:v1';
const HISTORY_KEY = 'foundit:history:v1';
const SEEDED_KEY = 'foundit:seeded:v1';
const HISTORY_LIMIT = 40;

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }

export interface AppState {
  items: BoardItem[]; history: HistoryEntry[]; showDemoData: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  setAvatarData: (dataUrl: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addItem: (input: Omit<BoardItem, 'id' | 'status' | 'isDemo' | 'mine'>) => BoardItem;
  markReunited: (id: string) => void;
  deleteItem: (id: string) => void;
  reuseItem: (id: string) => BoardItem | null;
  recordHistory: (title: string, itemId: string | null) => void;
  clearHistory: () => void; clearDemoData: () => void;
  itemById: (id: string) => BoardItem | undefined;
}

const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }

async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() };
    if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    else await setDoc(ref, base, { merge: true });
  } catch { /* best effort */ }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BoardItem[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const itemsRef = useRef<BoardItem[]>([]);
  const historyLoadedRef = useRef(false);
  const itemsLoadedRef = useRef(false);

  useEffect(() => {
    void (async () => {
      const [iRaw, hRaw, seeded] = await Promise.all([
        AsyncStorage.getItem(ITEMS_KEY), AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(SEEDED_KEY),
      ]);
      const loaded = loadJson<BoardItem[]>(iRaw);
      if (loaded && loaded.length > 0) setItems(loaded);
      else if (!seeded) { setItems(seedItems()); await AsyncStorage.setItem(SEEDED_KEY, '1'); }
      itemsLoadedRef.current = true;
      setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
      historyLoadedRef.current = true;
    })();
  }, []);

  useEffect(() => { itemsRef.current = items; if (itemsLoadedRef.current) AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items)).catch(() => undefined); }, [items]);
  useEffect(() => { if (!historyLoadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);

  // Auth readiness waits for Firebase to finish restoring any persisted
  // session — never mark ready on the first onAuthStateChanged callback.
  useEffect(() => {
    let alive = true;
    void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null });
      void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => {
        try {
          const snap = await getDoc(doc(db, 'users', u.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (data.displayName as string) || prev.name, photo: (data.photoData as string) || prev.photo } : prev));
          }
        } catch { /* keep auth profile */ }
      })();
    });
    return () => { alive = false; unsub(); };
  }, []);

  const showDemoData = useMemo(() => items.some((i) => i.isDemo), [items]);

  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (email: string, password: string) => { await signInWithEmailAndPassword(auth, email.trim(), password); }, []);
  const signUpWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = name.trim();
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
      setUser({ uid: cred.user.uid, name: cleanName, email: cred.user.email, photo: null, provider: 'password' });
      void upsertProfile({ ...cred.user, displayName: cleanName } as User);
    }
  }, []);
  const updateDisplayName = useCallback(async (name: string) => {
    const cu = auth.currentUser; if (!cu) return; const clean = name.trim();
    await updateProfile(cu, { displayName: clean });
    if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true });
    setUser((prev) => (prev ? { ...prev, name: clean } : prev));
  }, []);
  const setAvatarData = useCallback(async (dataUrl: string) => {
    const cu = auth.currentUser; if (!cu) return;
    if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: dataUrl }, { merge: true });
    setUser((prev) => (prev ? { ...prev, photo: dataUrl } : prev));
  }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (email: string) => { await sendPasswordResetEmail(auth, email.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);

  const recordHistory = useCallback((title: string, itemId: string | null) => {
    const full: HistoryEntry = { id: uid('h'), at: Date.now(), title, itemId };
    setHistory((prev) => [full, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);

  const addItem: AppState['addItem'] = useCallback((input) => {
    const full: BoardItem = { ...input, id: uid('item'), status: 'open', isDemo: false, mine: true };
    setItems((prev) => [full, ...prev]);
    recordHistory(`${full.kind === 'lost' ? 'Reported lost' : 'Reported found'}: ${full.title}`, full.id);
    return full;
  }, [recordHistory]);
  const markReunited = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'reunited' as const } : i)));
  }, []);
  const deleteItem = useCallback((id: string) => { setItems((prev) => prev.filter((i) => i.id !== id)); }, []);
  const reuseItem = useCallback((id: string): BoardItem | null => {
    const src = itemsRef.current.find((i) => i.id === id); if (!src) return null;
    const copy: BoardItem = { ...src, id: uid('item'), status: 'open', isDemo: false, mine: true, title: `${src.title} (again)` };
    setItems((prev) => [copy, ...prev]);
    recordHistory(`Reused ${src.title}`, copy.id);
    return copy;
  }, [recordHistory]);
  const clearDemoData = useCallback(() => { setItems((prev) => prev.filter((i) => !i.isDemo)); }, []);
  const itemById = useCallback((id: string) => itemsRef.current.find((i) => i.id === id), []);

  const value: AppState = {
    items, history, showDemoData, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail,
    updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest,
    addItem, markReunited, deleteItem, reuseItem, recordHistory, clearHistory, clearDemoData, itemById,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
