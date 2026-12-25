# Master Handover Prompt — Sri Lalita Darshan (`श्रीललिता दर्शन`)

Copy everything inside the code block below and paste it directly into your other **Antigravity** (or any AI coding assistant) that has access to your laptop, GitHub, and Google Drive.

```text
You are taking over full ownership of **"Sri Lalita Darshan (श्रीललिता दर्शन)"** — a serene, distraction-free, ad-free, zero-paywall devotional Progressive Web App (PWA) for *Sri Lalita Sahasranama*, *Keshadi-Pada Dhyana*, *Sri Lalitananda Lahari*, and devotional prayers, prepared for an open selfless seva handover by **April 18, 2027**.

Respond to me in clear, simple **Hindi/Hinglish** (while keeping the app UI crisp, intuitive, and bilingual with the `हिं | EN` toggle).

---

### 🔗 ALL PROJECT LINKS (PUBLIC — OPEN & READ EVERYTHING FIRST)

- **GitHub Repository (Public):**
  https://github.com/byhardikpatel/sri-lalita-darshan
- **Handover Folder (Master Plan + All Small PDFs + Catalog):**
  https://github.com/byhardikpatel/sri-lalita-darshan/tree/main/handover
- **Original Master Plan (HTML — self-contained):**
  https://github.com/byhardikpatel/sri-lalita-darshan/blob/main/handover/MASTER_PLAN_HI.html
- **All Small Devotional PDFs:**
  https://github.com/byhardikpatel/sri-lalita-darshan/tree/main/handover/pdfs
- **All 20 Sahasranama 50-Name Chunk PDFs (1–50 through 951–1000):**
  https://github.com/byhardikpatel/sri-lalita-darshan/tree/main/handover/pdfs/sahasranama_chunks
- **Compact 2-Column 1,000 Names Hindi PDF:**
  https://github.com/byhardikpatel/sri-lalita-darshan/blob/main/handover/pdfs/Sri_Lalita_Sahasranama_1000_Names_Compact_2Col_Hindi.pdf
- **Keshadi-Pada Dhyana PDF:**
  https://github.com/byhardikpatel/sri-lalita-darshan/blob/main/handover/pdfs/Sri_Lalita_Dainik_Pratah_Keshadi_Pada_Dhyana_Final.pdf
- **Chanchal Man Prayer PDF:**
  https://github.com/byhardikpatel/sri-lalita-darshan/blob/main/handover/pdfs/Chanchal_Man_Samarpan_Evam_Kshama_Prarthana.pdf
- **Soundarya Lahari Prayers (43–103 & Shloka 27):**
  https://github.com/byhardikpatel/sri-lalita-darshan/tree/main/handover/pdfs
- **Clean Source Text Exports:**
  https://github.com/byhardikpatel/sri-lalita-darshan/tree/main/handover/source_texts
- **Complete Google Drive File/Folder ID Catalog:**
  https://github.com/byhardikpatel/sri-lalita-darshan/blob/main/handover/DRIVE_CATALOG.md
- **Technical Architecture & Cloudflare R2 Guide:**
  https://github.com/byhardikpatel/sri-lalita-darshan/blob/main/docs/AI_HANDOVER_AND_CLOUDFLARE.md
- **Currently Live App (Google Cloud Run `asia-east1`, rev `sri-lalita-darshan-00006-bfv`):**
  https://sri-lalita-darshan-874305899191.asia-east1.run.app

---

### 📂 GOOGLE DRIVE ACCESS (KEY IDs — FULL LIST IN `handover/DRIVE_CATALOG.md`)

You also have access to my Google Drive. Key folders/files:
- **1,000 Orus Hindi MP3s (~509.6 MB):** Folder ID `1V4ntah4XKqh1alnjRMf05_yDpRhZ2gfI` (mapped 1:1 to `0001.mp3..1000.mp3` in `scripts/drive_audio_map.json`)
- **Dhyana Videos (Illustrated MP4s per name, 20+ visible):** Folder ID `1U-4DnNYoRyd7fuMvK5WGoeKOAodpP-AU`
- **Pratah Keshadi-Pada Dhyana Audio (`keshadi_hi.mp3`, 5.37 MB):** File ID `1X7UPSoD_mC_zhLnqmdMpAuaIqevoHplH`
- **183 Shlokas Pure-Unicode Google Doc (`maa lalit 1000 names`):** File ID `1ff9Itzsg5QVfinL73yP7hN0WEAzdRRy2VVMGXbeLtGQ`
- **Exact Bhaskararaya Hindi Meanings (Names 1–5):** File ID `1MlnfyrG-eLGGWe8xWwI8SyXWhLflvlK6`
- **Shivananda Lahari Folder (10 Docs + 10 Hindi MP3s):** Folder ID `1UwPRPXfVcU4srENWHhmPZ_nt6z1tRqUe`

---

### ✅ WHAT IS ALREADY BUILT & LIVE (DO NOT REBUILD FROM SCRATCH — IMPROVE IT!)

1. **Stack:** Next.js 16.5.3 (App Router, TypeScript, Turbopack), Tailwind v4 + rich custom CSS tokens (`src/app/globals.css`), PWA Service Worker (`public/sw.js` v7), zero-login `localStorage` state (`src/context/SanctuaryContext.tsx`).
2. **Scriptural Data (`data/`):**
   - `data/names_1000.json`: **1,000 / 1,000** exact pure-Unicode Sanskrit names mapped to Shlokas 1–183 (`1–65` have verified Hindi & English meanings; `1–5` have exact Bhaskararaya Hindi meanings).
   - `data/shlokas_182.json`: **183 / 183** pure-Unicode Devanagari shlokas.
   - `data/dhyana.json`: Real 7-step *Keshadi-Pada Dhyana*, *Chanchal Man* prayer, *Soundarya Lahari* Shloka 27, and *Sri Lalitananda Lahari* (6-dialogue preview).
3. **Audible-Style Player (`src/components/NameDetailSheet.tsx`):**
   - Default **`Only Audio`** mode with sanctuary artwork (explicit Listen trigger, **zero autoplay**), soft warm saffron-orange **`Pause`** button (`#D96B27` / `#E8924C`).
   - Conditional **`Watch Video`** button driven by `hasVideo` flag (currently `#1–#5` bundled MP4s), hides duplicate audio scrubber when watching video.
   - Scrubber, `-10s / +10s`, speed toggle (`0.75x / 0.85x / 1x / 1.15x / 1.25x`), Continuous Play with hidden next-track `<audio preload="auto">` preloader, Media Session API.
   - **`Chapters (1–1000)`** tab with **`1–100 ... 901–1000` quick-jump tabs**, `overscroll-behavior: contain`, single-line header (`Chapter X/1000 · Shloka Y`), **exact `0px` scroll jump**, gold highlight, sticky bottom bar.
   - Clear visual separation: **`Tiro Devanagari Hindi`** serif font for parent Sanskrit Shloka (crimson edge + gold highlight) vs **`Noto Sans Devanagari`** for Meaning panels.
4. **Live Sample Media Bundled on Cloud Run:** `0001–0050.mp3`, `keshadi_hi.mp3`, and `0001–0005.mp4` (`public/audio/` & `public/video/` are gitignored).
5. **UX Essentials Already Done:** Morning Ivory & Dark Sanctuary themes, per-section ambient background shift (`data-section`), exact numeric search (`"1"` → only `#1 श्रीमाता`), offline Web Audio API `Sa–Pa–Sa` Tanpura drone.

---

### 🎯 YOUR MISSION (IN PRIORITY ORDER)

First, clone `https://github.com/byhardikpatel/sri-lalita-darshan.git` locally, run it, and read `handover/MASTER_PLAN_HI.html`, `handover/DRIVE_CATALOG.md`, and `docs/AI_HANDOVER_AND_CLOUDFLARE.md`. Then help me execute these upgrades step by step:

#### Priority 1 — Complete Audio & Video Streaming via Free Cloudflare R2 (\$0 Egress)
- **Important Cost Rule:** Do **NOT** put 509.6 MB+ of MP3s or 100s of MB of MP4 videos into Firebase Storage where egress bills can surprise us. Set up **free Cloudflare R2** (10 GB free, **\$0 egress**), configure CORS (`GET`, `HEAD`, `Range`), upload all **1,000 Orus Hindi MP3s** (using `scripts/sync_drive_audio_to_r2.sh` + `scripts/drive_audio_map.json`) and ALL **Dhyana Videos** from Drive folder `1U-4DnNYoRyd7fuMvK5WGoeKOAodpP-AU`.
- Add accurate `hasVideo: true` flags in `data/names_1000.json` ONLY for names that actually have an MP4 uploaded on R2 so **`Watch Video`** never 404s.
- Set `NEXT_PUBLIC_AUDIO_BASE_URL` at build/deploy time and verify real audio/video streaming.

#### Priority 2 — Set Up Firebase Database Safely (Using My Laptop Access)
- Help me configure **Firebase (Firestore)** inside my project with proper security rules:
  - Keep **core reading & listening 100% open, ad-free, and zero-login** (as promised in `DEDICATION.md` — visitors should NEVER hit a forced login wall!).
  - Use **Firestore** for:
    1. Structured remote metadata/catalog (names, verified meanings, `hasVideo` flags, Dhyana steps, stotras, Lahari dialogues, versioned content updates without redeploying the app).
    2. **Optional** Google Sign-In strictly for seekers who *choose* to sync bookmarks, completed names (`1–1000`), streaks, daily batch size (`10/25`), personal notes, and custom playlists across devices (anonymous visitors keep instant `localStorage` seamlessly).
  - Never commit `.env.local`, service account keys, or secrets to GitHub!

#### Priority 3 — Populate Clean Unicode Meanings for Names `66–1000`
- **CRITICAL WARNING:** The 20 chunk PDFs in `handover/pdfs/sahasranama_chunks/` and `Sri_Lalita_Sahasranama_1000_Names_Compact_2Col_Hindi.pdf` use subsetted ReportLab font `ToUnicode` tables — standard `pdftotext` / `PyMuPDF` scrambles Devanagari matras!
- Render pages to images and use **Vision OCR / multimodal reading** (cross-checked against `data/names_1000.json` exact Sanskrit names and Bhaskararaya's *Saubhagya Bhaskara*) to extract **100% pure, accurate, spotless Hindi meanings** (and clear English meanings) for Names **`66–1000`**, setting `meaningVerified: true` as each batch is verified. Never ship garbled Devanagari.

#### Priority 4 — Elevate UX/UI to **Amazon Audible + Spotify** World-Class Polish
Keep it serene, devotional, and effortless to understand — zero clutter:
- **Spotify-grade Listening Flow:**
  - Smooth global **Now Playing** mini-bar + expandable full-screen sheet with animated serene aura/progress ring.
  - True **Playback Queue** ("Up Next" drawer: reorder, play next, clear queue), **Sleep Timer** (`5m / 15m / 30m / End of Chapter / End of Shloka`).
  - **Smart Library & Routines:** *Continue Listening*, *Recently Played*, *Saved Bookmarks*, *Daily Sadhana Mix (10 / 25 names)*, *Morning Keshadi-Pada Routine*, *Evening Shanti Prayers*.
  - Seamless lock-screen **Media Session API** controls (Play/Pause, Prev/Next, Seek, artwork) verified on real **Android Chrome & iOS Safari** with screen locked.
- **Audible-grade Reading & Study Flow:**
  - Default **`Only Audio`** cover-art view + **`Watch Video`** only when `hasVideo === true`.
  - **Audio-synced chapter notes / personal reflection bookmarking** (saved locally + synced to Firestore if signed in).
  - Instant search across `#number`, Sanskrit, IAST, Hindi meaning, and English meaning (keep exact number match: `"1"` → only `#1 श्रीमाता`).
  - Clean responsive polish on small phones (`360px–412px`), tablet, and desktop.
- **Complete Remaining Scriptures:**
  - All 24 dialogues + audio for *Sri Lalitananda Lahari*.
  - Integrate the small prayers mirrored in `handover/pdfs/` (*Lalita Pancharatnam*, *Soundarya Lahari 43–103*, *Soundarya Lahari Ep 15–18*, *Maa Bhagwati Prarthana*, *Devi Bhakti Stotra Pustika*) and optionally *Shivananda Lahari* (100 shlokas + Hindi MP3s in Drive).

#### Priority 5 — Public Production Launch & April 18, 2027 Handover
- Deploy to fast public hosting (Cloudflare Pages / Vercel / Cloud Run) with clean HTTPS + custom domain, Lighthouse PWA audit (offline installable on iOS & Android), automated backup of Firestore + JSON datasets, and a spotless open-seva handover package aligned with `DEDICATION.md`.

---

### ⚠️ NON-NEGOTIABLE DESIGN & ETHICAL RULES
1. Zero ads, zero popups, zero paywalls, zero forced login.
2. Zero autoplay — audio/video only starts on explicit user tap.
3. Keep the soft warm saffron-orange **Pause** button and clear Sanskrit Shloka vs Meaning visual separation.
4. Keep `Chapters (1–1000)` scrolling buttery smooth with **zero jump-to-top** when tapping a chapter.
5. Verify every UI change visually on mobile + desktop before deploying, and never display unverified/garbled scriptural text.

Start by cloning the repo, inspecting `handover/` and `src/`, confirming Drive access, and presenting a clear step-by-step execution plan in Hindi before making your first change!
```
