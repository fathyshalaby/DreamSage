# Nightcrumb

What you do by day turns up in your night. Nightcrumb puts what you ate, drank and did next to how you slept and what you dreamt, and shows which of it lines up for you.

- `mobile/` is the app, for iPhone, Android and the browser (Expo SDK 58, TypeScript).
- `web/` is the site: two landing pages, one for people who want better mornings and one for people who want to understand their dreams, and the browser version of the app under `/app`.
- `video/` makes the launch film, picture and sound, from code.
- The `.js` files in this folder are the earlier web prototype, called DreamSage. They don't run on their own and nothing uses them. Its description is at the end of this file.

## Run the app

The phone app uses Apple Health, Health Connect and home-screen widgets, so it needs a real build. Expo Go can't open it. The browser version has everything apart from those and reminders.

```
cd mobile
npm ci
npm test
npm run typecheck
npx expo start --web        # in a browser
npx expo run:android        # needs Android Studio
npx expo run:ios            # needs a Mac with Xcode
```

Every push builds an installable Android app and an iPhone simulator app: open the latest "Mobile app" run under Actions and download `android-apk` or `ios-simulator`.

## Change the site

The pages are written in `web/src/pages.mjs` with the same drawings as the app. Don't edit the `.html` files; they are built.

```
sh web/src/sync-art.sh                                  # only if the app's drawings changed
node web/src/build.mjs                                  # the pages. SITE=https://… sets the address in link previews
cd mobile && node scripts/web-app.mjs                   # the browser app, into web/app
NODE_PATH=$(npm root -g) node web/src/share.mjs         # link previews. Needs Playwright
python3 video/sound.py film.wav && node video/render.js 1920 1080 web/assets/film-wide.mp4 film.wav
```

### The AI that reads a dream

It is off until someone asks for it, one dream at a time (`mobile/src/app/dream/closer.tsx` shows everything that would go out). `web/api/closer.js` passes the dream to Claude and saves nothing. It stays closed until the host has all of these:

- `ANTHROPIC_API_KEY`, from a workspace with a monthly spend limit
- `DATABASE_URL`, with `web/setup.sql` run once. It holds a count of dreams per day, nothing else
- the privacy notice names who is responsible
- `AI_OPEN` set to `yes`. `AI_READS_PER_DAY` sets the daily limit for everyone together, 100 if left out

What it's told is in `web/api/_closer.js`. Test the door with `cd web && npm test`, which needs no key.

### Signups

Signups stay closed until the host has `DATABASE_URL` (run `web/setup.sql` once), the privacy notice names who is responsible, and `SIGNUPS_OPEN` is `yes`.

## Put it on your iPhone with TestFlight

You need a paid Apple Developer account and a free Expo account. You don't need a Mac.

```
cd mobile
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

It asks you to sign in to Apple and sets up the certificates. When Apple has processed the build, add yourself as an internal tester in App Store Connect and open TestFlight on your phone.

## How it decides what is a pattern

- Nothing is compared until there are 8 nights with something and 8 without, and nothing is called a possible pattern before 28 nights.
- It uses a permutation test, adjusted for the number of comparisons made.
- A pattern only says two things happen together. The four-week test, on nights chosen at random in advance, is how you find out whether one causes the other.
- You can say or type your whole day and your dream. The app sorts the day into things, and looks for words and subjects that are in both the day and the dream. This is word matching on the device, in English and German, with no AI service. It can miss things and be wrong, so everything it finds can be taken out.
- If you ask, an AI looks at one dream and finds links that share no word. It has to quote the dream for each one, and links with a quote that isn't there are thrown away. It asks a question and never says what a symbol means.
- Speech becomes text on the phone where the phone can do that. Otherwise, and in browsers, the maker's speech service may hear it, and the app asks first. The sound is never kept.
- A day with nothing logged counts as a "no" only if you marked the day complete.

Everything is stored on the phone, or in the browser. There is no account, and no server of ours holds what people enter. The app is for reflection and habits; it is not a medical device.

---

# The earlier web prototype

## Description

DreamSage is a comprehensive web application designed to help users track, analyze, and share their dreams. Built with React and powered by Supabase, this app offers a rich set of features for dream enthusiasts and those interested in exploring their subconscious mind.

## Features

- **Dream Logging**: Easily record your dreams with details such as mood, clarity, intensity, and themes.
- **Calendar View**: Visualize your dream patterns over time with an interactive calendar.
- **AI-Powered Insights**: Get personalized dream analysis and insights powered by OpenAI's language models.
- **Trend Analysis**: View graphical representations of your dream patterns, moods, and themes.
- **Sleep Tracking**: Log your sleep data and see how it correlates with your dreams.
- **Social Sharing**: Share your dreams with the community and explore others' experiences.
- **Customizable Settings**: Personalize your app experience with notification preferences and theme options.

## Technologies Used

- React
- Supabase (for backend and authentication)
- OpenAI API (for dream analysis)
- Recharts (for data visualization)
- Tailwind CSS (for styling)

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Supabase account
- OpenAI API key

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/dream-journal-app.git
   cd dream-journal-app
   ```

2. Install dependencies:
   ```
   npm install
   ```
   or
   ```
   yarn install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory and add the following:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key
   ```

4. Set up Supabase:
   - Create a new project in Supabase
   - Set up the following tables: `dreams`, `sleep_data`, `shared_dreams`, `user_settings`
   - Configure authentication methods as needed

5. Start the development server:
   ```
   npm run dev
   ```
   or
   ```
   yarn dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

## Project Structure

- `DreamJournalApp.js`: Main component and router
- `JournalTab.js`: Dream logging interface
- `CalendarTab.js`: Calendar view of dreams
- `InsightsTab.js`: AI-generated dream insights
- `TrendsTab.js`: Visualization of dream trends
- `TrackerTab.js`: Sleep tracking functionality
- `SocialTab.js`: Dream sharing and community features
- `SettingsTab.js`: User preferences and account settings
- `lib/supabaseClient.js`: Supabase client configuration

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## Acknowledgments

- OpenAI for providing the AI model for dream analysis
- Supabase for the backend infrastructure
- The React community for the amazing ecosystem of tools and libraries

