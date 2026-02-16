# DailyGrind 🔥

A personal fitness tracker PWA. Track daily workouts, build streaks, and view weekly stats — all from your phone's home screen, no app store needed.

## Quick Setup

```bash
# Install dependencies
npm install

# Run locally
npm run dev
```

Open `http://localhost:5173` on your phone (same WiFi network) to test.

## Deploy to Vercel (Free)

### Option A: GitHub + Vercel (recommended)
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click "New Project" → Import your repo
4. Vercel auto-detects Vite — just click "Deploy"
5. You'll get a URL like `dailygrind.vercel.app`

### Option B: Vercel CLI
```bash
npm i -g vercel
vercel
```

## Install on Your Phone

Once deployed:
1. Open your Vercel URL in your phone's browser
2. **iPhone**: Tap Share → "Add to Home Screen"
3. **Android**: Tap the ⋮ menu → "Add to Home Screen" (or you'll see an install prompt)

The app will get its own icon and open fullscreen like a native app.

## Features
- ⚡ Tap to check off exercises each day
- 🔥 Streak tracking
- 📊 Weekly progress chart
- ➕ Add/remove custom exercises
- 📱 Works offline after first load
- 💾 Data saved locally on your device

## Customization
Edit `src/App.jsx` to change the default exercises in `DEFAULT_EXERCISES`, or just add/remove them in the app itself.
