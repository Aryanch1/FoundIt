import { useWindowDimensions } from 'react-native';
/**
 * FoundIt design tokens.
 * Identity: a neighbourhood notice board with a signal. Deep teal
 * #0F766E is the ONE theme colour, amber #F59E0B the signal accent for
 * match scores and found badges, cool mint paper #F2FAF7 the ground,
 * ink #12312C. Outfit (700/800) is the display face — never used by a
 * prior app (Sora, Fraunces, Bricolage Grotesque, Archivo, Space
 * Grotesk, DM Serif, Bebas Neue, Zilla Slab, Baloo 2, Fredoka and
 * Playfair Display all belong to earlier apps). Navigation is a FLAT
 * bottom tab bar (Board / Report / Matches / Settings) with a teal
 * underline active state, plus a search-first top board. Hero is a
 * search and data hero: a huge Outfit "Lost it? Found it?" headline,
 * a search field, and a live counts strip. No step rail, no photo
 * hero, no floating glass pill tab bar — deliberately unlike
 * EventPrep (plum #4A2545, Playfair Display, step rail, ivory).
 * Refresh motif: a beacon ping — a magnifying glass sweeping with
 * expanding teal rings.
 */
export const palette = {
  ground: '#F2FAF7', groundDeep: '#DDEEE8',
  teal: '#0F766E', tealDeep: '#0B4F4A', tealSoft: '#D9F0EA', tealPale: '#EAF6F2',
  amber: '#F59E0B', amberDeep: '#B45309', amberSoft: '#FDEECB',
  ink: '#12312C', inkSoft: '#33544D', inkLight: '#6B8A83',
  ok: '#15803D', okSoft: '#DCF2E3', warn: '#B45309', warnSoft: '#FDEECB',
  error: '#B42318', errorSoft: '#FDECEA', success: '#15803D', successSoft: '#DCF2E3',
  body: '#33544D', muted: '#8AA69E', line: 'rgba(18, 49, 44, 0.12)',
  surface: '#FFFFFF', glass: 'rgba(255, 255, 255, 0.62)', glassStrong: 'rgba(255, 255, 255, 0.88)',
  sheet: 'rgba(255, 255, 255, 0.94)', aurora: ['#F2FAF7', '#EAF6F2', '#FDEECB'] as const,
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 28, sheet: 38, pill: 999, input: 24 } as const;
export const font = { display: 'Outfit_700Bold', displayHeavy: 'Outfit_800ExtraBold', bold: 'Outfit_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 38, lineHeight: 44, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 52, lineHeight: 58, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#12312C', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#0F766E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#12312C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 20, columns: 1, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 28, columns: 1, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1024, pad: 32, columns: 2, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 40, columns: 3, twoPane: true, display: type.displayWide };
}
