# FoundIt

The community lost and found helper. Report a lost item or a found item, browse the board by category and place, get likely matches scored on category, colour, place and date, and share a clear post written for you.

## Who it helps

Anyone who has lost keys, a wallet, an umbrella, a water bottle, an earbuds case or a student ID card, and anyone honest who found one. Neighbours, students, library and gym staff, and small communities that still rely on a corkboard and hope.

## Features

- **The board**: search first home screen with live counts (lost, found, reunited), category chips (keys, wallet, umbrella, water bottle, earbuds case, ID card, other) and lost/found filters.
- **Report**: lost or found toggle, category, colour, place, date, description and a contact hint. The form starts fresh every visit.
- **Matching**: every report is scored against the opposite kind on four honest signals, same category (40), same colour (25), same or nearby place (20), close date (up to 15), with the reasons shown next to every score.
- **Write my post**: a clear, shareable post written from exactly the details given, labelled DEMO or LIVE AI.
- **Safety first**: every post and match carries the same guidance. Meet in a public place, never share a home address, and verify ownership before handing anything over.
- **Seeded demo board**: seven clearly labelled demo items (a lost navy umbrella at Glassboro Library, a found black wallet near the park, lost house keys, a found water bottle, a lost earbuds case, a found student ID card, and a found navy umbrella that matches the lost one), clearable in Settings.
- **Accounts**: Welcome gate with Continue with Google, create account (name, email, password, confirm), log in with forgot password, and guest mode for one visit only. Signed in users stay signed in, edit their profile and picture in Settings, and keep a history of past reports for one tap reuse.

## Live web app

Coming with the publish step. The app runs on Android, iOS and web from one codebase.

## Design

Figma design file: https://www.figma.com/design/uSS4ajL5rH170ddbv3E8Hu

Identity, tokens, screen inventory, transition plan and per screen quality notes live in [DESIGN.md](DESIGN.md). In short: deep teal #0F766E with an amber #F59E0B signal accent on cool mint paper, Outfit display type, a search first board with a flat bottom tab bar (Board, Report, Matches, Settings), category icon tiles, 28px radius cards, pill buttons, spring press states with haptics, and a beacon ping pull to refresh motif.

## How to run

```sh
npm install
npm run start        # Expo dev server
npm run web          # web in the browser
npm run android      # Android (Expo Go or emulator)
npm run ios          # iOS (Expo Go or simulator)
npx expo export --platform web   # production web build into dist/
```

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS and web (expo-router).
- Java backend: Spring Boot 3.3.5 in `backend/` serving `POST /api/match`, `POST /api/write` and `GET /api/health` (see `backend/README.md`).
- AI: Google Gemini (`gemini-3.5-flash-lite`) through the backend, key server side only. Without a key or a backend, the app runs its on-device demo matcher and writer and labels the output DEMO.
- Firebase Authentication (Email/Password + Google) and Firestore with owner only rules (`users/{uid}`), wired through a platform split module so native sessions persist. No Firebase project exists yet (TODO-FOUNDIT placeholders in `lib/firebase.ts` and `lib/firebase.native.ts`, `firebaseConfigured=false`); until the publish step creates one, the app runs fully in local and guest mode.
- Animation: react-native-reanimated springs, expo-blur frosted glass (two layer structure), expo-linear-gradient, expo-haptics.

## Backend notes

The Java service is build verified locally (`./mvnw -o test`, 13 tests) and ships with run instructions in `backend/README.md`. It is not hosted yet, so the app calls its on-device demo matcher and writer by default and labels results DEMO. Set `EXPO_PUBLIC_API_URL` to a deployed backend origin to switch the app to live answers.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See LICENSE.

© Aryanmouli Cherupalli
