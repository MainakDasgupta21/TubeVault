# TubeVault

> Your personal YouTube learning library — turn passive saving into active, structured learning with spaced revision, AI assistance, and rich analytics.

TubeVault is a full-stack **MERN** application. Save any YouTube video, organize it with categories and collections, take timestamped notes, get AI-generated summaries/notes/tags, and never forget what you learned thanks to a built-in spaced-repetition revision system.

---

## ✨ Features

- **Save any YouTube URL** (watch, `youtu.be`, shorts, embed) → auto-fetches title, thumbnail, channel, duration.
- **Library** with grid/list views, full-text search, and filters (category, status, difficulty, collection, favorites) + sorting & pagination.
- **Video detail** page with an embedded player, clickable **timestamps that seek the player**, auto-saving notes, tags, difficulty, status, category & collection.
- **AI assistant** (Google Gemini) — summarize, generate key concepts + interview questions, and suggest tags.
- **Spaced repetition** — revisions scheduled at Day 1 → 3 → 7 → 14 → 30 with a today queue + calendar view and streak tracking.
- **Dashboard & Analytics** — stat cards and Recharts graphs (category pie, status bar, saved-over-time line), most-revised list.
- **Collections & Categories** — Spotify-style collections and color/icon coded categories.
- **Settings** — profile, password, dark/light theme, import/export (JSON & CSV), delete account.
- **Auth** — email/password with JWT (httpOnly access + refresh cookies) and optional Google OAuth.
- Polished dark-first UI with glass-morphism, Framer Motion animations, confetti on revision, and a mobile bottom-nav.

---

## 🧱 Tech Stack

**Frontend:** React 19 · Vite · React Router 7 · Zustand · TanStack Query v5 · Tailwind CSS v4 · Framer Motion · React Hook Form + Zod · Recharts · Axios · lucide-react

**Backend:** Node.js · Express · MongoDB + Mongoose · JWT · Bcrypt · Passport (Google OAuth) · Express Validator

**External APIs (free tiers):** YouTube Data API v3 · Google OAuth 2.0 · Google Gemini

---

## 📁 Structure

```
TubeVault/
├── client/          # React + Vite frontend
│   └── src/
│       ├── components/  (ui, video, layout, dashboard, revision, ai, …)
│       ├── pages/       (Login, Dashboard, Library, VideoDetail, …)
│       ├── hooks/       (useVideos, useRevisions, useAI, …)
│       ├── services/    (api, auth, videos, youtube, ai, resources)
│       ├── store/       (Zustand: auth, ui, toast)
│       └── lib/         (utils, constants, confetti)
└── server/          # Express API
    └── src/
        ├── controllers/  routes/  models/  middleware/
        ├── config/       (db, passport)
        ├── services/     (youtubeService, geminiService)
        ├── utils/        (spacedRepetition, exportData, tokens, seed)
        └── validators/
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node 24)
- MongoDB running locally or a MongoDB Atlas URI

### 1) Backend

```bash
cd server
npm install
cp .env.example .env   # then edit values (Windows: copy .env.example .env)
npm run dev            # starts on http://localhost:5000
```

Minimum required `.env` values are `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `CLIENT_URL`.
External keys (`YOUTUBE_API_KEY`, `GEMINI_API_KEY`, Google OAuth) are **optional** — the app degrades gracefully:
- Without `YOUTUBE_API_KEY`, metadata is fetched via YouTube **oEmbed** (title, thumbnail, channel).
- Without `GEMINI_API_KEY`, AI buttons return a friendly "not configured" message.
- Without Google credentials, the Google button is disabled.

Optional demo data:
```bash
npm run seed   # creates demo@tubevault.dev / demo1234 with sample content
```

### 2) Frontend

```bash
cd client
npm install
npm run dev    # starts on http://localhost:5173 (proxies /api → :5000)
```

Open the app, register an account, and start saving videos.

---

## 🔑 Environment Variables (`server/.env`)

| Key | Description |
| --- | --- |
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Frontend origin for CORS & OAuth redirect |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Token signing secrets |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | Google OAuth (optional) |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key (optional) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | Gemini AI key + model (optional, default `gemini-1.5-flash`) |

---

## 🔌 API Overview

Auth: `POST /api/auth/register|login|logout|refresh-token`, `GET /api/auth/me`, `GET /api/auth/google[/callback]`
Videos: `GET/POST /api/videos`, `GET/PUT/DELETE /api/videos/:id`, `PATCH /api/videos/:id/favorite|status|revise`
YouTube: `POST /api/youtube/fetch`
Categories: `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`
Collections: `GET/POST /api/collections`, `PUT/DELETE /api/collections/:id`, `GET /api/collections/:id/videos`
Revisions: `GET /api/revisions/today|schedule`, `POST /api/revisions/:videoId/complete`
Analytics: `GET /api/analytics/overview|by-category|watch-progress|revision-streak`
AI: `POST /api/ai/summarize|generate-notes|generate-tags|categorize`
Users: `PUT /api/users/profile|password`, `DELETE /api/users/account`, `GET /api/users/export`, `POST /api/users/import`

---

## 🧠 Spaced Repetition

When a video is saved, Revision #1 is scheduled for tomorrow. Completing a revision schedules the next one using intervals **1 → 3 → 7 → 14 → 30** days. `GET /api/revisions/today` returns items due today or overdue.

---

## 📦 Production Build

```bash
cd client && npm run build   # outputs client/dist
cd server && npm start       # serve the API
```

Serve `client/dist` from any static host and point it at your API (set `VITE_API_URL` if not same-origin).

---

## ▲ Deploy to Vercel (single project)

TubeVault deploys as **one Vercel project**: the React app is served as static files
and the Express API runs as a serverless function at `/api/*` on the **same domain**
(so cookie auth works with no CORS). This is wired up by the root `vercel.json` and
`server/api/index.js` (a serverless entry that reuses a cached Mongo connection).

### 1. Use MongoDB Atlas
Vercel can't reach a local DB. Create a free **M0** cluster, add a DB user, set
**Network Access → `0.0.0.0/0`**, and copy the SRV connection string
(`mongodb+srv://user:pass@cluster.mongodb.net/tubevault`).

### 2. Push to GitHub
```bash
git add . && git commit -m "Deploy TubeVault"
git remote add origin https://github.com/<you>/tubevault.git
git push -u origin main
```

### 3. Import into Vercel
- New Project → import the repo.
- **Framework Preset: Other** and leave Root Directory at the repo root —
  `vercel.json` controls the build, so don't override Build/Output settings.

### 4. Add Environment Variables (Project → Settings → Environment Variables)
| Variable | Required | Notes |
| --- | --- | --- |
| `MONGO_URI` | ✅ | Atlas connection string |
| `JWT_SECRET` | ✅ | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_REFRESH_SECRET` | ✅ | different from `JWT_SECRET` |
| `CLIENT_URL` | ✅ | your Vercel URL (set after first deploy) |
| `YOUTUBE_API_KEY` | optional | enables full metadata (oEmbed fallback otherwise) |
| `GEMINI_API_KEY` | optional | enables AI features |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | optional | Google OAuth |

`NODE_ENV=production` is set by Vercel automatically (this enables `Secure` cookies).
You do **not** need a client env var — the frontend calls the relative `/api` path.

### 5. Deploy, then finalize URLs
After the first deploy Vercel gives you a domain. Set `CLIENT_URL` to it and redeploy.
If using Google OAuth, add `https://<your-domain>/api/auth/google/callback` to your
Google Cloud **Authorized redirect URIs** and set `GOOGLE_CALLBACK_URL` to match.

### Caveats on serverless
- The in-memory YouTube cache and rate-limiter are per-instance (best-effort), not global.
- Gemini calls can occasionally approach the function timeout on the free tier; bump
  `maxDuration` if needed.

---

## License

MIT
