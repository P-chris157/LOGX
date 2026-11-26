# LOGX

The main page runs LogX v2 with workout logging, training plans, history, and AI Coach. The original tracker is available at `/legacy.html`.

## Deploy to the existing Vercel project

Commit these files to the root of the existing LOGX repository and push to the production branch. Vercel builds with `npm run build` and serves the `dist` directory and the functions in `api/`. Use Node.js 22.12+ or 24.

Offline coaching works by default. For live Gemini coaching, open LogX v2 **Settings** and enter your Gemini API key on each device you use. The app sends the key and relevant workout details to its server function when you request live coaching.

## Move workout data

- On a device where you used the original tracker, open the same production URL and use **Settings → Import original workouts** in v2 to copy completed workouts into v2 history. This keeps any v2 workouts already there. Use **Open original tracker** for legacy body weights, templates, notes, and unfinished sessions.
- To move existing v2 data between URLs or devices, export a JSON backup from the old v2 app and restore it using **Settings → Import Backup** in the new app. Restoring a v2 backup replaces the saved workouts and custom exercises on the receiving device. Older v2 backups include only the data their export feature saved.

## Local development

```sh
npm ci
npm run dev
npm run build
```

Vite serves the frontend during local development. Use Vercel's local development server to exercise the deployed API routes.

## Original tracker

# FitLog - Workout Tracker PWA

A fast, reliable workout tracker that works great on iPhone via Safari > Add to Home Screen.

## Features

- **Workout Logging**: Quick set entry with reps, weight, and optional RPE
- **Previous Set Reference**: See your last workout's performance while logging
- **Exercise Library**: 98+ pre-loaded exercises, searchable and filterable
- **Custom Exercises**: Add your own exercises that integrate seamlessly
- **Workout Templates**: Push/Pull/Legs and more, with custom template support
- **Progress Tracking**: Per-exercise charts showing your progression
- **Body Weight Tracking**: Log and visualize weight over time
- **Rest Timer**: Auto-starts after completing a set
- **Backup/Restore**: Export and import your data as JSON
- **Offline Support**: Works without internet after first load
- **No Account Required**: All data stored locally on your device

## Tech Stack

- React + TypeScript
- Vite (build tool)
- IndexedDB via Dexie.js (data storage)
- Recharts (charts)
- PWA with Service Worker
