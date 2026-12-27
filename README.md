# Somnia

Somnia is an open-source dream and sleep journal. You log what you dreamt and what you did during the day, then the app shows honest patterns between those records: late sugar, caffeine, stress, screen time, calendar load, sleep quality, and dream tone.

The repository stays [`fathyshalaby/DreamSage`](https://github.com/fathyshalaby/DreamSage). The app people see is Somnia.

It runs as a web app, an installable PWA on iPhone, Android, and macOS, and a native Expo app for iOS and Android.

Somnia has two modes, switchable anytime in **You**:

- **Dreamer.** Softer rose, lavender, and plum. Leads with dream journaling, symbols, tone, and gentle reflections.
- **Performance.** Midnight slate, indigo, and amber. Leads with sleep score, hours, and daytime trigger correlations, including 28-day self-tests.

The pattern engine never invents clinical claims. It compares your own nights, waits until there is enough data, and says when a result could still be chance.

## Features

- **Dream journal.** Title, narrative, recurring figures and symbols, tone, lucid/nightmare flags, and the night it belongs to.
- **Daytime log.** Diet and intake, stress level, exercise, screen time, meetings, late evening events, and your own items.
- **Day-to-dream patterns.** Frequency comparisons, permutation tests, charts of the nights themselves, and a calendar timeline.
- **Two modes.** Dreamer and Performance, chosen in onboarding and changeable later.
- **Local-first.** Works with no account and no backend. Data stays in the browser or on the phone.
- **Sample data.** Onboarding can load a sample month so the correlation view is visible immediately.
- **Calendar.** Native device calendar on iPhone and Android. Optional Google Calendar OAuth on the web. Sample calendar events when those sources are unavailable.
- **Optional Supabase sync.** If you add project keys, you can upload or download the journal.
- **Installable.** Manifest, icons, service worker, and Apple / Android home-screen support.

## Quickstart

```
git clone https://github.com/fathyshalaby/DreamSage.git
cd DreamSage
npm install
npm run dev
```

Open [http://localhost:8081](http://localhost:8081).

Walk through the four onboarding steps, choose Dreamer or Performance, then tap **Explore with sample month**. **Replay onboarding** in You lets you see the flow again. **Clear the made-up data** resets the sample.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Expo web app |
| `npm test` | Runs unit tests for the pattern engine, store, calendar samples, and web helpers |
| `npm run typecheck` | Typechecks the app |
| `npm run lint` | Lints the app |
| `npm run build` | Builds the static site and browser app into `web/` |
| `npm run e2e` | Smoke-tests the running web app with Playwright |

From `mobile/` you can also run `npx expo start --web`, `npx expo run:ios`, or `npx expo run:android`.

## Local mode, calendar, and optional Supabase

By default Somnia stores everything locally. No environment variables are required.

### Calendar

- iPhone / Android: **You → Sources → Connect** the device calendar. Somnia asks permission, then imports meeting counts and late-evening events.
- Web: set `EXPO_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID` to enable Google Calendar OAuth. Without that key, **Load sample Google Calendar events** still fills the pattern engine.
- Sample events are labeled as samples and can be cleared with the rest of the made-up data.

### Supabase

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor.
3. Enable **Anonymous sign-in** under Authentication.
4. Copy [`.env.example`](.env.example) to `mobile/.env` and fill in:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
EXPO_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID=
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

The service worker caches the app so it can open offline after the first visit.

### Native iPhone and Android

Health data, device calendar, widgets, and reminders need a native build. Expo Go is not enough for those extras. The browser and PWA include the journal, logging, patterns, and sample calendar events.

```
cd mobile
npx expo run:ios
npx expo run:android
```

GitHub Actions on this repo also builds an Android APK and an iPhone simulator app.

### macOS desktop

Use the PWA install above, or run the web app locally with `npm run dev`.

## How patterns are decided

- A comparison needs 8 nights with a habit and 8 without. Nothing is called a possible pattern before 28 nights.
- The test is a permutation test on your own nights, adjusted for the number of comparisons.
- A pattern means two things happened together. It does not mean one caused the other.
- Empty days count as "did not happen" only after you mark the day complete.
- Sample data is labeled as made up and can be cleared without deleting entries you added yourself.

Somnia is for reflection and habits. It is not a medical device.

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
