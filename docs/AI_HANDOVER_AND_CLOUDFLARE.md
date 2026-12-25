# AI Handover, Master Plan Audit & Free Cloudflare R2 Setup Guide

This document is written so **any developer or AI assistant** opening this repository can immediately understand everything built in **Sri Lalita Darshan (`श्रीललिता दर्शन`)**, compare it against the original master plan ([`MASTER_PLAN_HI.html`](./MASTER_PLAN_HI.html)), and guide the next steps — especially connecting **free Cloudflare R2** to stream all 1,000 audio files and videos publicly.

---

## 1. Quick Links

- **GitHub Repository (Public):** https://github.com/byhardikpatel/sri-lalita-darshan
- **Live App (Google Cloud Run, `asia-east1`):** https://sri-lalita-darshan-874305899191.asia-east1.run.app
- **Original Master Plan:** [`docs/MASTER_PLAN_HI.html`](./MASTER_PLAN_HI.html)
- **Seva Dedication:** [`DEDICATION.md`](../DEDICATION.md)

*(Note: The Cloud Run service is deployed from Google Cloud project `true-terminus-hlhpf` with bundled sample audio `#1–#50`, `keshadi_hi.mp3`, and sample videos `#1–#5`.)*

---

## 2. Folder Structure

```text
sri-lalita-darshan/
├── docs/
│   ├── MASTER_PLAN_HI.html            # Original Hindi master plan uploaded by the creator
│   └── AI_HANDOVER_AND_CLOUDFLARE.md  # This handover, status matrix & Cloudflare R2 guide
├── data/
│   ├── names_1000.json                # All 1,000 exact Sanskrit names mapped to Shlokas 1–183
│   ├── shlokas_182.json               # All 183 pure-Unicode Devanagari shlokas
│   └── dhyana.json                    # Real 7-step Keshadi-Pada Dhyana, Chanchal Man prayer, Soundarya Lahari 27, Sri Lalitananda Lahari (6-dialogue preview)
├── scripts/
│   ├── drive_audio_map.json           # Complete 1,000-file Drive ID ↔ 0001.mp3..1000.mp3 map
│   └── sync_drive_audio_to_r2.sh      # Helper script to sync Drive audio to Cloudflare R2
├── public/
│   ├── images/                        # Hero sanctuary, Keshadi-Pada, Lahari dark art, PWA icons
│   ├── manifest.json                  # PWA install manifest
│   └── sw.js                          # Service worker (v5; bypasses /audio/, /video/, Range requests)
│   # NOTE: /public/audio/ (41 MB) and /public/video/ (29 MB) are gitignored;
│   #       full library lives in Google Drive and should be served from Cloudflare R2.
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout + Google Fonts stylesheet (Noto Sans Devanagari)
│   │   ├── globals.css                # Morning Ivory & Dark Sanctuary themes, ambient section palettes, saffron Pause, Audible cover scrim
│   │   └── page.tsx                   # App entry point
│   ├── context/
│   │   └── SanctuaryContext.tsx       # Zero-login localStorage state, हिं | EN toggle, continuous play, Media Session API, skipBy(-10/+10)
│   ├── components/
│   │   ├── SanctuaryApp.tsx           # Shell layout + active section ambient background
│   │   ├── TopBar.tsx & BottomNav.tsx # Clear desktop pill menu + mobile 4-tab navigation
│   │   ├── HomeView.tsx               # 3-step reading guide, featured artwork, sample videos
│   │   ├── NamesView.tsx              # Exact numeric search ("1" → only #1 श्रीमाता) + list
│   │   ├── NameDetailSheet.tsx        # Amazon Audible-style player: Only Audio (with artwork) / Watch Video, -10s/Play↔Saffron Pause/+10s, Chapters (Scroll 1–1000) with zero jump-to-top
│   │   ├── DhyanaView.tsx             # 1-step-at-a-time 7-step Keshadi-Pada Dhyana + prayers + Lahari preview
│   │   ├── ProgressView.tsx           # Local progress, bookmarks, daily batch (10/25), font scale, Tanpura
│   │   ├── MiniPlayer.tsx             # Persistent bottom audio bar
│   │   └── FocusPlayerSheet.tsx       # Full-screen contemplation mode + Web Audio Tanpura
│   └── lib/
│       ├── audio.ts                   # Resolves NEXT_PUBLIC_AUDIO_BASE_URL or local bundled samples
│       ├── data.ts                    # Data accessors + exact numeric match search
│       ├── storage.ts                 # localStorage helpers
│       ├── tanpura.ts                 # Pure Web Audio API Sa–Pa–Sa drone synthesizer
│       └── types.ts                   # TypeScript interfaces
├── .env.example                       # Shows NEXT_PUBLIC_AUDIO_BASE_URL=
├── .gcloudignore                      # Keeps Cloud Run --no-build uploads under 250 MiB
├── next.config.ts                     # images: { unoptimized: true }
├── DEDICATION.md                      # Open seva dedication (target handover: April 18, 2027)
└── README.md                          # Quick overview & local start
```

---

## 3. Built vs. Pending Status (Honest Audit)

### Completed & Live-Verified
- **Zero ads, zero login, zero tracking:** Pure `localStorage` persistence.
- **Exact Scriptural Text:** 1,000 / 1,000 pure-Unicode Sanskrit names + 183 / 183 pure-Unicode Devanagari shlokas + 7-step Keshadi-Pada Dhyana + Chanchal Man prayer.
- **Audible-style Name Reader (`NameDetailSheet.tsx`):**
  - Default **`Only Audio`** mode displays sanctuary cover artwork + Sanskrit name + IAST.
  - Conditional **`Watch Video`** button driven by `hasVideo` flag (safe fallback to bundled `#1–#5`), switches to the native `<video>` player with poster artwork (no autoplay), and hides the duplicate audio scrubber.
  - Explicit **`Listen`** trigger (zero autoplay) turning into a soft warm saffron-orange **`Pause`** button (`#D96B27` light / `#E8924C` dark).
  - Scrubber, `-10s` / `+10s`, speed toggle (`0.75x / 0.85x / 1x / 1.15x / 1.25x`), Continuous Play with hidden next-track `<audio preload="auto">` preloader.
  - **`Chapters (Scroll 1–1000)`** tab with **`1–100 ... 901–1000` quick-jump century tabs**, `overscroll-behavior: contain`, **zero jump-to-top**, gold row highlight, and sticky bottom bar (`SELECTED · CHAPTER #N · Open Player →`).
  - **Typography Separation:** Classical **`Tiro Devanagari Hindi`** serif font for parent Sanskrit Shlokas (crimson edge + gold highlight) vs **`Noto Sans Devanagari`** for Meaning panels.
- **Clear Navigation & Ambient Themes:** Desktop pill menu + mobile 4-tab bar, Morning Ivory & Dark Sanctuary themes, per-section ambient background shift (`data-section`), bolder `Noto Sans Devanagari` (500–700), clear contrast separation between Sanskrit Shloka and Meaning panels.
- **Exact Numeric Search:** Typing `"1"` + pressing Search returns only `#1 श्रीमाता` and opens the player cleanly.
- **Offline Tanpura Drone:** Pure Web Audio API `Sa–Pa–Sa` drone synthesizer.
- **Sample Real Media Bundled on Live Cloud Run:** Hindi Orus MP3s `0001–0050.mp3` (35 MB), `keshadi_hi.mp3` (5.4 MB), and illustrated videos `0001–0005.mp4` (28.7 MB).

### Remaining / Next Steps
1. **Serve all 1,000 Audio MP3s (~509.6 MB) & Videos (`0006–1000`) via Free Cloudflare R2** (see Section 5 below — Cloud Run `--no-build` has a 250 MiB upload limit, so full media cannot be bundled inside the app container).
2. **Clean Unicode Meanings for Names `66–1000`:** Currently only Names `1–65` have verified Hindi & English meanings (`1–5` include exact Bhaskararaya Hindi meanings). Older PDFs in Drive used subsetted ReportLab font mappings that scramble Devanagari on text extraction — so garbled text was intentionally excluded. Next AI should either import clean Unicode Docs/TXT/HTML or run accurate OCR (e.g., Gemini Vision / Tesseract `hin+san`).
3. **Full *Sri Lalitananda Lahari* Dialogues:** Currently displays a 6-dialogue preview (target: all 24 dialogues + full contemplation audio).
4. **Public Custom Domain:** Attach a clean domain (free `.cloud.run` subdomain or custom domain via Cloudflare DNS).
5. **Security & QA Polish:** Ensure smooth mobile wrapping on narrow screens (e.g., `All Chapters →` line in utility bar and `Chapters (Scroll 1–1000)` tab label), and test offline PWA install on iOS Safari & Android Chrome.
6. **April 18, 2027 Seva Handover:** Final clean repository & R2 handover package.

---

## 4. Google Drive Reference IDs (No Credentials Stored)

| Asset | Google Drive ID | Notes |
|---|---|---|
| Audio Folder (`Audio of Lalita Sahasranama`, 1,000 MP3s, ~509.6 MB) | `1V4ntah4XKqh1alnjRMf05_yDpRhZ2gfI` | Mapped 1:1 in `scripts/drive_audio_map.json` |
| Dhyana Videos Folder (`0001–0005.mp4` sampled) | `1U-4DnNYoRyd7fuMvK5WGoeKOAodpP-AU` | Illustrated videos matching each name's audio |
| Shlokas Google Doc (`maa lalit 1000 names`) | `1ff9Itzsg5QVfinL73yP7hN0WEAzdRRy2VVMGXbeLtGQ` | Pure Unicode source for 183 shlokas |
| Bhaskararaya txt (`1 to 5 Lalita Sahasranama.txt`) | `1MlnfyrG-eLGGWe8xWwI8SyXWhLflvlK6` | Exact Hindi meanings for Names 1–5 |
| Keshadi-Pada Dhyana PDF | `1TOnmW1U5Yv9CXyPTol8HA1YtOMJ99Og6` | Pure Unicode 7-step Dhyana |
| Keshadi-Pada Pratah Dhyana Audio (`keshadi_hi.mp3`) | `1X7UPSoD_mC_zhLnqmdMpAuaIqevoHplH` | 5.37 MB |
| Chanchal Man Prayer PDF | `1HzLyeOdymwdGo25EJIdLMcTndeEznXj2` | Pure Unicode |
| Compact 2-Col Hindi PDF (font-scrambled on `pdftotext`) | `18XpHif2Fs5cvUvAjDmZm1DqsoZhghbBJ` | Needs clean Doc/TXT or OCR for Names 66–1000 |

---

## 5. Free Cloudflare R2 Setup (Public Hosting + All 1,000 Audio/Video)

**Why Cloudflare R2?**
- **Free Tier:** 10 GB storage/month, 1M Class A writes, 10M Class B reads, **\$0 egress bandwidth fees** (perfect for streaming all 1,000 MP3s ~509.6 MB and videos publicly with zero surprise bills).

### Step-by-Step Guide
1. **Create Free Cloudflare Account & R2 Bucket:**
   - Sign in at `dash.cloudflare.com` → **R2 Object Storage** → **Create Bucket** (e.g., `sri-lalita-darshan-media`).
   - Enable **Public Development URL** (`https://pub-xxxx.r2.dev`) or connect your own custom domain (e.g., `media.yourdomain.org`).
   - Add a **CORS Policy** allowing `GET`, `HEAD` and `Range` headers from your app origin (or `*` for public open seva).
2. **Upload All Audio & Video from Google Drive:**
   - Use [`scripts/sync_drive_audio_to_r2.sh`](../scripts/sync_drive_audio_to_r2.sh) with [`scripts/drive_audio_map.json`](../scripts/drive_audio_map.json) (or `rclone copy` between Google Drive and Cloudflare R2).
   - Required folder structure inside the bucket:
     ```text
     /audio/hi/0001.mp3 .. 1000.mp3
     /audio/sa/0001.mp3 .. 1000.mp3        (optional)
     /audio/en/0001.mp3 .. 1000.mp3        (optional)
     /audio/dhyana/keshadi_hi.mp3
     /audio/dhyana/keshadi_en.mp3          (optional)
     /audio/dhyana/lahari_hi.mp3           (optional)
     /video/hi/0001.mp4 .. 1000.mp4        (for every name that has a video)
     ```
3. **Update `src/lib/audio.ts` (one small detail to remember):**
   - Right now `hasBundledVideo(id)` checks `id <= 5` and `isCdnConfigured()` unlocks video buttons for all IDs once `NEXT_PUBLIC_AUDIO_BASE_URL` is set. If only *some* videos (e.g., `1–120`) are uploaded to R2, add a `hasVideo` boolean per name in `data/names_1000.json` so **`Watch Video`** only appears for names whose MP4 actually exists!
4. **Set One Environment Variable & Redeploy:**
   - Set `NEXT_PUBLIC_AUDIO_BASE_URL=https://pub-xxxx.r2.dev` (on Cloud Run, Cloudflare Pages, or Vercel — note that `NEXT_PUBLIC_*` variables are baked in at `npm run build` time).
   - Rebuild and redeploy! Your live app immediately streams all 1,000 audio files and videos globally for free.
5. **Optional — Host the Frontend Free on Cloudflare / Vercel Too:**
   - Connect this GitHub repo (`byhardikpatel/sri-lalita-darshan`) directly to **Cloudflare Pages** (with `@cloudflare/next-on-pages` / OpenNext) or keep it running on **Google Cloud Run** (`https://sri-lalita-darshan-874305899191.asia-east1.run.app`) and add a free custom domain via Cloudflare DNS.
