# DreamSage

DreamSage is an open-source dream journal. You log what you dreamt and what you did during the day, then the app shows honest patterns between those records: late sugar, caffeine, stress, screen time, sleep quality, and dream tone.

It runs as a web app, an installable PWA on iPhone, Android, and macOS, and a native Expo app for iOS and Android.

The pattern engine never invents clinical claims. It compares your own nights, waits until there is enough data, and says when a result could still be chance.

## Features

- **Dream journal.** Title, narrative, recurring figures and symbols, tone (calm, vivid-feeling, lucid, nightmare), and the night it belongs to.
- **Daytime log.** Diet and intake (late sugar, caffeine, heavy or late meals, alcohol), stress level, exercise, screen time, naps, and your own items.
- **Day-to-dream patterns.** Frequency comparisons, permutation tests, charts of the nights themselves, and a calendar timeline.
- **Local-first.** Works with no account and no backend. Data stays in the browser or on the phone.
- **Sample data.** One tap loads a sample week or a sample month so you can try the correlation view immediately.
- **Optional Supabase sync.** If you add project keys, you can upload or download the journal. Without keys, nothing leaves the device.
- **Installable.** Manifest, icons, service worker, and Apple / Android home-screen support.

## Quickstart

```
git clone https://github.com/fathyshalaby/DreamSage.git
cd DreamSage
npm install
npm run dev
```

Open [http://localhost:8081](http://localhost:8081).

On the welcome screen, tap **Load sample month** to see patterns from made-up nights, or **Load sample week** for a shorter journal. **Delete everything** or **Clear the made-up data** resets the local store.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Expo web app |
| `npm test` | Runs unit tests for the pattern engine, store, and web helpers |
| `npm run typecheck` | Typechecks the app |
| `npm run lint` | Lints the app |
| `npm run build` | Builds the static site and browser app into `web/` |
| `npm run e2e` | Smoke-tests the running web app with Playwright |

From `mobile/` you can also run `npx expo start --web`, `npx expo run:ios`, or `npx expo run:android`.

## Local mode and optional Supabase

By default DreamSage stores everything locally with AsyncStorage / browser storage. No environment variables are required.

To enable optional sync:

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor.
3. Enable **Anonymous sign-in** under Authentication.
4. Copy [`.env.example`](.env.example) to `mobile/.env` and fill in:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

5. Restart `npm run dev`.
6. Open **You** and use **Upload this journal** or **Download the synced journal**.

Sync is off until those keys exist. The anon key is a public client key; keep row-level security enabled.

## Install on iPhone, Android, and macOS

### PWA (fastest)

1. Open the web app in Safari, Chrome, or Edge.
2. iPhone / iPad: Share → **Add to Home Screen**.
3. Android: browser menu → **Install app** or **Add to Home screen**.
4. macOS Safari or Chrome: **File → Add to Dock** or the install icon in the address bar.

The service worker caches the app so it can open offline after the first visit. Safari may clear storage for sites that are not on the home screen, so install it if you want the journal to last.

### Native iPhone and Android

The phone app uses Expo. Health data, widgets, and reminders need a native build; Expo Go is not enough for those extras. The browser and PWA include the journal, logging, and patterns.

```
cd mobile
npx expo run:ios       # Mac with Xcode
npx expo run:android   # Android Studio
```

Cloud builds:

```
cd mobile
npx eas-cli@latest login
npx eas-cli@latest build --platform ios
npx eas-cli@latest build --platform android
```

GitHub Actions on this repo also builds an Android APK and an iPhone simulator app.

### macOS desktop

Use the PWA install above, or run the web app locally with `npm run dev`. The same Expo project can be wrapped later; the supported path today is the installable web app plus the iOS / Android native builds.

## How patterns are decided

- A comparison needs 8 nights with a habit and 8 without. Nothing is called a possible pattern before 28 nights.
- The test is a permutation test on your own nights, adjusted for the number of comparisons.
- A pattern means two things happened together. It does not mean one caused the other.
- Empty days count as "did not happen" only after you mark the day complete.
- Sample data is labeled as made up and can be cleared without deleting entries you added yourself.

DreamSage is for reflection and habits. It is not a medical device.

## Project layout

- `mobile/` — Expo app for web, iOS, and Android
- `web/` — landing pages and the exported browser app
- `supabase/schema.sql` — optional sync table
- `prototype/` — the earlier non-running web mock, kept for history
- `video/` — launch film sources

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests are welcome.

## License

[MIT](LICENSE)
