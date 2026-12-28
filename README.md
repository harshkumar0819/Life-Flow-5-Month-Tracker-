Permanent Link which run on Vercel :
https://life-flow-5-month-tracker.vercel.app/

# The Level Up Journal — 2027

A calm, distraction-free, **132-day personal study diary** built for daily use from **4 January 2027 to 15 May 2027** (daily study limit: **5 hours 30 minutes**).

Designed to feel like a warm paper journal rather than a crowded corporate dashboard — responsive on laptop, tablet, and mobile, PWA-ready, and backed by local caching with optional free-tier **Supabase** cross-device sync.

---

## What's Inside

- **Daily Diary (Main Screen):** Programmatically generated pages for all 132 days (no manual duplicate files), day navigation (`Prev` / `Today` / `Next` + 132-day calendar index), main targets, working checkboxes for all 6 subjects, custom extra tasks, inline study timer & manual time recorder, energy tag, ruled notes area, and evening reflection.
- **Learning Roadmap:** Five progressive months (Jan–May 2027) with real monthly progress, focus topics, linked projects, and clickable day ribbons.
- **DSA Tracker:** Log problems, topic, difficulty, status (`Solved`, `Attempted`, `Needs Revision`), mistakes, links, and revision counts.
- **English Communication:** Daily template (5 vocab, 10 phrases, 15m listening, 10–15m speaking, 5m sentences), saved word bank, phrasebook, and 19-week speaking & mock interview tracker.
- **Blender Studio Log:** ~45 min/day creative track with 8 portfolio milestones leading to a final animated short, plus custom milestones.
- **Real Project Tracker:** All 5 monthly portfolio projects (CLI Expense Tracker → Inventory Management System → Production-style REST API → Tested & Deployed Backend App → AI-Powered Real-World Application) with deliverables, features, testing checklists, bugs log, GitHub commits, README, screenshots & deployment tracking.
- **Journal Progress (Analytics):** Daily, weekly, monthly, overall, subject-wise progress, DSA solved, project milestones, recorded study time, streaks, and a clickable 132-day consistency quilt — **strictly computed from your actual saved data**.
- **AI Study Coach (Free / No API Key):** 6 copyable prompt builders (explain, revision quiz, debug code, interview practice, dynamic recovery plan using your actual missed tasks, and daily notes summary) with a one-click **Open ChatGPT** button.
- **Sync, Backup & PWA:** Instant `localStorage` caching, manual JSON export/import backup, optional Supabase authentication + cloud sync, and an installable Progressive Web App shell.

---

## 1. Run Locally

Requirements: Node.js 18+ (tested with Node 24).

```bash
npm install
npm run dev
```

Open the printed `http://localhost:5173` URL.

Run tests and production build:

```bash
npm test
npm run build
```

---

## 2. Local-only Mode vs. Cross-Device Cloud Sync

- **Without Supabase keys (default):** The journal works completely in **Local-only mode**. Everything saves automatically inside your browser's `localStorage`. **Important:** `localStorage` does **not** sync between your laptop and your phone. Use **Sync → Export JSON backup** anytime if you want a manual copy.
- **With Supabase free tier (recommended for laptop + mobile):** One URL, real email/password sign-in, and automatic cloud sync across devices.

### Set Up Supabase (Free Tier, ~5 minutes)

1. Go to [https://supabase.com](https://supabase.com) and create a free account and project.
2. In your Supabase project dashboard, open **SQL Editor → New Query**.
3. Copy and paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   - This creates a `public.journal_state` table with **Row Level Security (RLS)** so only you can read or write your own journal.
4. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public key**
5. Create a `.env.local` file in the project root (copy from `.env.example`):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

6. Restart `npm run dev`. Click the **Sync** badge in the top-right corner to create your account and sign in.

> Note: If Supabase email confirmation is enabled, check your inbox after signing up before signing in. You can also toggle confirmation in **Authentication → Providers → Email** while testing.

---

## 3. Publish Free to One Public URL (Vercel or Netlify)

### Option A: Vercel (Recommended)

1. Push this repository to GitHub.
2. Go to [https://vercel.com](https://vercel.com), click **Add New → Project**, and import your repo.
3. Keep the detected Vite defaults (`Build Command: npm run build`, `Output Directory: dist`). `vercel.json` is already included for SPA routing.
4. Under **Environment Variables**, add (optional for cloud sync):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. You'll receive a permanent HTTPS URL you can open on both laptop and mobile!

### Option B: Netlify

1. Push this repository to GitHub.
2. Go to [https://app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**.
3. `netlify.toml` is already configured (`npm run build`, publish `dist`, SPA redirect).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Site configuration → Environment variables** if using cloud sync.
5. Deploy!

---

## 4. Install as an App (PWA)

Once deployed over HTTPS:
- **Android (Chrome):** Open your URL → tap menu (`⋮`) → **Add to Home screen / Install app**.
- **iPhone (Safari):** Open your URL → tap **Share** → **Add to Home Screen**.
- **Laptop (Chrome / Edge):** Click the **Install** icon in the right side of the address bar.

---

## Project Structure

```text
src/
  data/
    dates.ts          # Exact 132-day calendar utilities (4 Jan – 15 May 2027)
    curriculum.ts     # Programmatic daily task, roadmap, project & milestone generator
  lib/
    analytics.ts      # Pure calculations from real saved state
    prompts.ts        # AI Study Coach prompt builders
    storage.ts        # Local cache, normalization, backup export & merge
    supabase.ts       # Optional Supabase client & sync helpers
  hooks/
    useJournal.ts     # Central state + local cache + debounced Supabase sync
  components/
    DailyJournalView.tsx
    RoadmapView.tsx
    DSATrackerView.tsx
    EnglishView.tsx
    BlenderView.tsx
    ProjectsView.tsx
    AnalyticsView.tsx
    AICoachView.tsx
    SyncSettingsView.tsx
    DatePickerModal.tsx
    ProgressRing.tsx
    SyncStatusBadge.tsx
supabase/
  schema.sql          # Ready-to-run PostgreSQL table + RLS policies
public/
  manifest.webmanifest
  sw.js
  icon.svg / icon-192.png / icon-512.png
```
