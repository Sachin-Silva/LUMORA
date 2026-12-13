# LUMORA — Book Discovery & Reading Notes App

**IN3210 Mobile Applications Development · Assignment 2**

LUMORA is a cross-platform React Native (Expo SDK 58 + TypeScript) book discovery application built for index digits **`96`**:

- **Last digit (`6`) — Domain: Books & Reading** — Discover books by subject or search query, inspect full book metadata, and curate a persistent reading list powered by the [Open Library API](https://openlibrary.org/developers/api).
- **2nd-last digit (`9`) — Twist: Personal Notes & Photos** — Attach a personal reading note and a camera or gallery photo to any favourited book. Notes and photos persist across app restarts, appear on the Details screen (with indicator previews on Favourites cards), support editing and removal, and handle Camera/Photo Library permission denials cleanly.

### Demo Video
- **[Watch the LUMORA Demo & Code Walkthrough Video (Google Drive)](https://drive.google.com/file/d/1zq1Hgf4fAq5aLEeTMD3kCctXPSpYZirL/view?usp=sharing)**

---

## Features Overview

### Core Features
- **Authentication & Validation (`DummyJSON`)**: Login and simulated Registration (`POST /auth/login`, `GET /auth/me`, `POST /users/add`) validated via `react-hook-form` + `zod`. Auth tokens are stored strictly in device Keychain/Keystore using `expo-secure-store` (never AsyncStorage). Logout wipes the secure session cleanly.
- **Typed Navigation (`Expo Router`)**: Separate `(auth)` stack and protected authenticated `(tabs)` + `book/[id]` stack using `Stack.Protected`. Bottom tabs include **Discover**, **Favourites**, and **Profile**. Book Details receives only a typed `id` route parameter and fetches its own full Open Library record.
- **Open Library Discovery**: Browse curated genres (Fiction, Sci-Fi, Mystery, Fantasy, History, Philosophy) or search titles/authors with loading skeletons, error state with Retry, pull-to-refresh + **New Picks** pagination, and clear empty states.
- **Persistent Reading List**: Add/remove favourites from Home, Details, or Favourites. Persisted across app restarts via `AsyncStorage` + Redux Toolkit listener middleware.
- **Personal Notes & Photos (Twist)**: Attach, edit, or delete written notes (up to 500 characters, Zod-validated) and photos captured from the camera or selected from the photo library (`expo-image-picker`). Photos are copied from temporary OS cache into permanent app document storage via `expo-file-system` (`Paths.document`) so they survive app restarts. Denied and permanently-denied permissions surface an inline warning with **Try Again** / **Open Settings** (`Linking.openSettings()`).
- **Design System & Accessibility**: Centralized Light/Dark theme tokens (`src/theme/tokens.ts`), **100% Feather icons** (`@expo/vector-icons/Feather`), responsive container sizing, and `≥ 48dp` touch targets across all controls.

### Bonus Features Implemented
1. **Persisted Dark Mode Toggle**: Instant Light / Dark theme switcher available on Login, Create Account, Discover, and Profile, persisted across restarts in `AsyncStorage`.
2. **Reanimated Spring Favourite Interaction**: Smooth spring-scale heart animation built with `react-native-reanimated` (`AnimatedHeartButton`) plus spring tab indicators.
3. **React Native Testing Library Component Tests**: Component tests for `BookCard` and `PersonalNoteSection` alongside 5 Jest unit test suites (**22 passing tests across 7 suites**).

---

## Screenshots

### Authentication & Dark Mode

| Login (Light) | Create Account | Login (Dark Mode) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/login.png" alt="Login Light" width="230" /> | <img src="docs/screenshots/register.png" alt="Create Account" width="230" /> | <img src="docs/screenshots/login-dark.png" alt="Login Dark Mode" width="230" /> |

### Discovery, Details, Reading List & Profile

| Discover (Fiction & Top Pick) | Genre Filtering (Mystery) | Book Details |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.jpg" alt="Discover Home" width="230" /> | <img src="docs/screenshots/home-mystery.jpg" alt="Mystery Genre Filter" width="230" /> | <img src="docs/screenshots/details.jpg" alt="Book Details" width="230" /> |

| Favourites (Reading List) | Personal Notes & Photo Filter | Profile & Inline Edit |
| :---: | :---: | :---: |
| <img src="docs/screenshots/favourites.jpg" alt="Favourites Reading List" width="230" /> | <img src="docs/screenshots/favourites-notes.png" alt="Favourites Filtered by Notes and Photos" width="230" /> | <img src="docs/screenshots/profile.jpg" alt="Profile and Edit Drawer" width="230" /> |

---

## Setup & Running Locally

### Prerequisites
- Node.js 20+ and npm
- Expo Go app on an Android/iOS device, or an Android Emulator / iOS Simulator

### Installation & Commands

```bash
# 1. Clone the repository
git clone https://github.com/Sachin-Silva/LUMORA.git
cd LUMORA

# 2. Install dependencies
npm install

# 3. Start the Expo development server
npx expo start
```

Scan the QR code with **Expo Go** (Android/iOS) or press `a` / `i` to open in an emulator/simulator.

### Demo Login Credentials (DummyJSON)
- **Username:** `emilys`
- **Password:** `emilyspass`
*(You can also test full Registration validation on the Sign Up screen before signing in.)*

### Verification Scripts

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint check (expo lint)
npm test            # Jest unit tests + RNTL component tests
```

---

## Architecture Overview

LUMORA uses a **feature-based folder structure** that keeps routing, API access, state management, persistence, validation, and UI strictly decoupled:

```text
src/
├── app/                         # Thin Expo Router screens & navigators ONLY
│   ├── _layout.tsx              # Redux Provider, hydration, Stack.Protected auth guard
│   ├── (auth)/                  # Unauthenticated stack (login, register)
│   ├── (tabs)/                  # Authenticated bottom tabs (index, favourites, profile)
│   └── book/[id].tsx            # Typed book details route (receives workId only)
├── features/
│   ├── auth/                    # DummyJSON RTK Query API, authSlice, Zod schemas, SecureStore
│   ├── books/                   # Open Library RTK Query API, mappers, Home & Details screens
│   ├── favourites/              # favouritesSlice, AsyncStorage helpers, Reanimated heart, tab
│   ├── notes/                   # Twist: notes.schema, media.service (FileSystem + ImagePicker), UI
│   └── profile/                 # ProfileScreen (user card, reading stats, Dark Mode, logout)
├── store/                       # Redux store, typed hooks, AsyncStorage persistence listener
├── theme/                       # Centralized theme tokens (light/dark), themeSlice, useAppTheme
├── navigation/                  # Typed route param definitions and navigation helpers
└── components/                  # Shared UI primitives (Button, Input, StateView, ScreenContainer)
```

---

## State Management Choice

I chose **Redux Toolkit with RTK Query** over Redux Thunks or Redux-Saga for async server state:

1. **Zero-boilerplate caching & request lifecycle**: RTK Query automatically manages `isLoading`, `isFetching`, `isError`, `refetch`, request deduplication, and in-memory caching for Open Library subject feeds, search queries, and book details.
2. **Clean separation of server state vs. client state**: Remote Open Library and DummyJSON calls stay inside `booksApi` and `authApi`, while local persistent domain state (`auth`, `favourites` + attached notes/photos, `theme`) lives in focused Toolkit slices.
3. **Composable multi-endpoint hydration via `queryFn`**: Open Library's `/works/{id}.json` endpoint returns author keys rather than author names and serves ratings from a separate `/ratings.json` endpoint. RTK Query's custom `queryFn` lets `getBookDetails` fetch the work, resolve author names, and pull ratings in parallel under one cached query hook.
4. **Automatic side-effect persistence**: Redux Toolkit's `createListenerMiddleware` watches all favourite and note mutations and writes the updated reading list to `AsyncStorage` (and cleans up deleted photo files) in one central place rather than scattering storage calls across UI components.

---

## Key Decisions

1. **Copying picked/captured photos into `Paths.document` instead of storing raw picker URIs**: `expo-image-picker` returns temporary URIs in the OS cache directory, which Android and iOS can purge on app restart or memory pressure. In `src/features/notes/media.service.ts`, every selected or captured image is copied into a dedicated `lumora-photos/` folder inside `Paths.document` via Expo SDK 58's `File`/`Directory` API, and deleted when replaced, removed, or when the book is unfavourited.
2. **Strict split between `expo-secure-store` and `AsyncStorage`**: Authentication tokens and session credentials are stored exclusively in `expo-secure-store` (backed by iOS Keychain and Android Keystore) in `src/features/auth/auth.storage.ts`. Non-sensitive application data (favourites, reading notes, photo paths, and dark mode preference) uses `AsyncStorage`. This preserves security best practices while remaining compatible with Expo Go and EAS builds.
3. **ID-only Details route with independent multi-call fetch**: Navigating to `/book/[id]` passes only the Open Library Work ID (e.g., `OL82563W`) rather than serializing a book object through navigation params. `BookDetailsScreen` independently fetches full work details, author profiles, and community ratings via `useGetBookDetailsQuery(bookId)`, ensuring fresh data, full descriptions, and reliable behavior even if opened directly.
4. **Decoupling the Twist feature via composition (`renderPersonalNotes`)**: Rather than tightly coupling `BookDetailsScreen` inside `features/books` to `features/notes`, `src/app/book/[id].tsx` composes `PersonalNoteSection` into `BookDetailsScreen` through a render prop. This keeps feature boundaries clean and makes both components independently testable with React Native Testing Library.
