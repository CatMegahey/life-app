# Steady

Steady merges the Freeweight gym tracker and the habit and challenge app into one app. The habit app is the engine: when you finish a workout, it logs your training habit for you. This repo holds a clickable prototype built with Expo (SDK 58, React Native). You can run it on your phone in Expo Go.

The screens, visual style and sample data come from the "Habit and Freeweight core loop prototype" design canvas. The rules come from "Habit & challenge app: product spec v1".

## Open it on your phone (no computer needed)

The app is published with EAS Update on the `preview` channel. Install **Expo Go** (SDK 58), then scan this link as a QR code, or open it on the phone:

`exp://u.expo.dev/ae6d18aa-6f11-4ef3-a3be-81b583f46dc5?channel-name=preview&runtime-version=exposdk:58.0.0`

To publish a new version to the same link: `EXPO_TOKEN=... npx eas-cli update --branch preview --environment preview --message "..."`

## Run it from your computer

1. Install **Expo Go** from the App Store or Google Play. This project uses Expo SDK 58, so update Expo Go if you already have it.
2. On your computer, with Node 20 or newer:
   ```bash
   git clone https://github.com/catmegahey/life-app.git
   cd life-app
   npm install
   npx expo start
   ```
3. Scan the QR code that appears in the terminal. On iPhone, use the Camera app. On Android, scan it from inside Expo Go.
   - Your phone and computer must be on the same Wi-Fi. If the QR code doesn't connect (for example on office or public Wi-Fi), use `npx expo start --tunnel` instead.

You can also open it in a browser with `npx expo start --web`. On the web, the confirmation dialogs (start over, load demo, discard workout) don't show.

## Your data and the demo

- **Sign up (Apple, Google or email)** runs the onboarding: pick habits, set up training, write your why. Your own data follows the **real date**. On the training step you can bring in your workout history from a CSV file. In Freeweight that's Settings → Download CSV. Hevy and Strong exports work too.
- **Look around with demo data** opens Cat's demo story, the same one as the designs, fixed on Monday 14 December. The demo is stored separately. A banner on Today takes you back to your own data, which the demo never changes.
- **Settings → Data:**
  - **Back up my data** saves a `.json` file through the share sheet (Files, iCloud Drive, Google Drive, mail).
  - **Restore from a backup** brings that file back.
  - **Import workouts** adds more from a CSV, and skips workouts that are already there.
- **Restore from a backup** on the Welcome screen gets you back in on a new phone.

Data is stored on the phone, inside Expo Go. Deleting Expo Go deletes it, so make a backup now and then.

## What works

- **Core loop:** Today → Start Push day (or the 10-minute version) → tick sets (rest timer starts on its own, weights and reps are editable) → Finish → the training habit logs itself, with insights from this session → Back to Today. You can minimise a workout and come back to it later, or discard it.
- **Partial days:** the 10-minute version always logs as partial and keeps the streak. A full routine with fewer than two thirds of its sets ticked also logs as partial.
- **Honest slips:** log "I had a drink" with a count and a note. The streak resets, but clean days, money kept and the body-change timeline keep going. The app plays your why back to you.
- **Insights:** money, drinks and kcal from your baseline; records (estimated 1 rep max); volume against the last session; a weekly review with a "pattern spotted" card from your own logs; weekly volume in alcohol-free weeks against weeks with a slip.
- **Habit detail:** month calendar (tap any past day to log or fix it), timeline milestones, your why. Target habits (100 push-ups a day) take a count, and push-ups from workouts count automatically.
- **Discover:** challenge and habit templates (start tomorrow or today), training programs, and a create-your-own form (quit, build or target, schedule, value per day).
- **Train, Progress, exercise library and detail, workout history, Settings** (training days and split, rest timer, 10-minute versions, edit your why).

Nothing in this version is social, and there are no points or levels.

## Not in this prototype

These show a short "not in this prototype yet" message: notifications and the daily message time, Apple Health, body measurements, custom exercises, and editing baselines after setup. There are no accounts or cloud sync. Sign-in buttons just start onboarding. Upper/Lower and Full body splits reuse the Push, Pull and Legs routines.

## Code map

- `App.tsx` loads fonts and providers.
- `src/Shell.tsx` holds the tab bar and screen stack.
- `src/nav.tsx` is a small navigator (Android back button supported).
- `src/store.tsx` holds the state, actions and saving. The core loop is in `finishWorkout`.
- `src/engine.ts` derives every number (streaks, clean days, money, records, patterns, daily message). Nothing derived is stored.
- `src/data/seed.ts` has the demo data, and `src/data/catalog.ts` has the exercises, routines and templates.
- `src/screens/*` holds one file per screen. The shared components are in `src/ui/*`.

```bash
npx tsc --noEmit   # type check
```
