# FoundIt — Design

## Identity (written before coding)

A neighbourhood notice board with a signal. The board is the product: search first, counts visible, every item one tap from its likely match.

- **Layout structure**: search and data hero on the Board (huge typographic headline, search field, live counts strip, category chips), then a single column item list; two pane at 840dp and up (hero and filters left, list right).
- **Navigation pattern**: FLAT bottom tab bar, Board / Report / Matches / Settings, white surface, teal underline active state. No floating pill, no step rail.
- **Hero treatment**: typographic plus data. No photo hero. "Lost it? Found it?" in Outfit 800, a search pill, and three big count numbers (LOST / FOUND / REUNITED).
- **Card shapes**: 28px radius frosted glass cards (two layer structure: outer shadow view, inner overflow hidden clip with the blur layer) with a 56px category icon tile in soft teal.
- **Display font**: Outfit (700/800) via @expo-google-fonts/outfit. Never used by a prior app.
- **Palette**: deep teal #0F766E (one theme colour), teal deep #0B4F4A, amber signal #F59E0B (found badges, match accents, kicker), cool mint paper #F2FAF7 ground, ink #12312C.
- **Refresh motif**: beacon ping. A magnifying glass beacon whose rings expand and whose amber centre pulses while data refreshes; the pull distance scrubs the ring scale. On web, the header Refresh button replays it.

Distinct from the previous app, EventPrep (plum #4A2545, Playfair Display, ivory, numbered step rail, countdown data hero): different colour family, different display font, different navigation chrome (flat tab bar with underline vs labelled ivory bar plus step rail), different home structure (search board vs single event hero), different refresh motif (beacon ping vs gold ribbon).

## Tokens

- Colours: see `lib/theme.ts` palette (teal, tealDeep, tealSoft, tealPale, amber, amberDeep, amberSoft, ground, groundDeep, ink scale, ok/warn/error, surface, glass).
- Type: display 38/52 Outfit 800, title 24 Outfit 700, subtitle 17/700, body 15, caption 12/600, label 11/700 tracked.
- Spacing: 8 point grid (4/8/16/24/32/48). Radii: cards 28, sheets 38, inputs 24, pills fully round.
- Buttons: primary is a teal gradient pill with a soft teal glow shadow; secondary is a white pill with a hairline border. Every tappable springs to 0.95 on press with a light haptic on primary actions; chips pop to 1.12 when selected; loading is bouncing dots, never a frozen button or a stock spinner.

## Screen inventory (full flow)

1. **Welcome** (gate): teal deep ground, beacon mark, headline, intro; Continue with Google / Create account (name, email, password, confirm with match check) / Log in (with Forgot password reset email) / Continue without an account (guest, per visit only).
2. **Board (Home)**: beacon refresh row, kicker, headline, search field, counts strip, category chips, lost/found filter chips, item list with category icon tiles, kind badges and DEMO badges; empty state with a Report call to action.
3. **Report**: lost/found toggle chips, category chips, colour chips, title, place, date, description, contact hint, safety line, AI write help card with DEMO/LIVE badge and the generated post, save with inline validation, success state linking to Matches and the new item.
4. **Item detail**: back link, big category tile, kind and DEMO badges, title, meta line, status, about card, shareable post card (write on tap), possible matches with score pills, safety card; owners can mark reunited or remove their report.
5. **Matches**: per report sections with scored matches and reasons, DEMO/LIVE badge, empty state explaining the flow, safety card.
6. **Settings**: profile card (avatar, email, sign in method, display name edit, picture change with client side resize to base64, password reset for password accounts, sign out) or guest card routing to Welcome; demo data clear; history with one tap reuse and clear history; help and about with the version read from app config only.
7. **Help**: six question and answer cards covering the board, matching, DEMO meaning, safety, fresh selections plus history, and privacy.
8. **States**: loading (bouncing dots, beacon), empty (board, matches, history), error (inline form errors, item not found screen), success (saved report, reunited, profile saved, all confirmed in place where the user is looking).

## Transition and animation plan

- Stack screens slide from the right (expo-router default spring-like timing); tab switches replace instantly with a haptic tick so the board feels like one surface.
- Cards and list rows enter with a staggered rise on first mount; the counts strip numbers are static text (no layout thrash).
- Buttons: spring scale to 0.95 on press in, overshoot settle on press out; glow shadow tightens visually via the gradient surface.
- Chips: pop scale 1.12 then settle when they become selected.
- Refresh: beacon rings scale with pull progress; while refreshing the rings pulse (repeat timing) and the list settles back with the native refresh control.
- AI actions: bouncing dots while waiting; the result card appears in place under the button that asked for it (visible feedback where the user is looking).

## Responsive plan

Breakpoints in `lib/theme.ts` (`useResponsive`), driven by window width:

- **Phones 5 to 7 inch (under 600dp, checked at 360 / 390 / 430 CSS px)**: single column, full width cards, search and chips wrap, bottom tab bar.
- **Foldable folded / large phone (600 to 840dp, checked at 600)**: same flow, content capped at 640, larger display type.
- **Tablet / foldable unfolded (840 to 1280dp, checked at 840 and 1024)**: two pane Board (hero and filters left, list right), content capped at 1024, primary actions kept clear of the centre crease.
- **Desktop web (1280dp and up, checked at 1440)**: centred shell capped at 1120, two pane layouts, hover friendly targets, never a stretched phone UI.

Rules at every size: no horizontal scrolling, no truncated or overlapping text, tap targets at least 44px, instant reflow on resize, rotation and unfold.

## Per screen quality and distinctness (honest self check)

Scale: quality against the 8 shared premium rules in the design reference; distinctness = could this screen be mistaken for EventPrep's?

| Screen | Quality | Distinctness | Notes |
| --- | --- | --- | --- |
| Welcome | 8/10 | 9/10 | Teal deep ground and Outfit headline read nothing like EventPrep's plum and Playfair gate; same proven four option structure, which is a functional requirement, not a look. |
| Board | 9/10 | 10/10 | Search first board with counts strip and icon tiles has no counterpart in EventPrep; the strongest screen. |
| Report | 8/10 | 9/10 | Chip driven form in teal; the lost/found toggle and colour chips are unique to this concept. Form density is the quality limiter. |
| Item detail | 8/10 | 9/10 | Big icon tile plus match list; shares the generic card stack pattern with most apps, kept distinct by tiles, badges and score pills. |
| Matches | 8/10 | 10/10 | Score pills with reasons are a FoundIt only surface. |
| Settings | 7/10 | 7/10 | Standard account card set by the standing accounts spec; distinctness comes from palette and type only. Accepted: the accounts system is intentionally identical across apps. |
| Help | 7/10 | 8/10 | Question cards in the app palette; content is FoundIt specific (matching, safety). |

No screen shares EventPrep's home structure, navigation chrome, or display font. The floating glass pill tab bar is not used; the tab bar is flat with an underline.
