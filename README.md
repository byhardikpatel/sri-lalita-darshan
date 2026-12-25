# Sri Lalita Darshan (`श्रीललिता दर्शन`)

A serene, distraction-free, mobile-first Progressive Web App (PWA) for **Sri Lalita Sahasranama**, **Keshadi-Pada Dhyana**, **Sri Lalitananda Lahari**, and closing devotional prayers.

- Zero advertisements, zero popups, zero forced login, zero paywalls.
- **Audible-style Name Reader:** Default **Only Audio** mode with sanctuary cover artwork, explicit **Listen / Pause** (soft saffron-orange pause state, zero autoplay), `-10s / +10s` transport, speed control (`0.75x / 0.85x / 1x / 1.15x / 1.25x`), continuous play with next-track preloading, conditional **Watch Video** toggle (`hasVideo`), **Tiro Devanagari Hindi** serif Shloka vs **Noto Sans Devanagari** Meaning, and **Chapters (Scroll 1–1000)** with `1–100 ... 901–1000` quick-jump tabs and zero jump-to-top.
- **Live Preview (Cloud Run `asia-east1`):** https://sri-lalita-darshan-874305899191.asia-east1.run.app
- **Complete AI Handover Folder (Plan + All Small PDFs + Drive Catalog):** [`handover/`](./handover/README.md) · **[Copy-Paste Master Prompt](./handover/MASTER_PROMPT.md)**
- **Full AI Handover & Free Cloudflare R2 Guide:** [`docs/AI_HANDOVER_AND_CLOUDFLARE.md`](./docs/AI_HANDOVER_AND_CLOUDFLARE.md)
- **Original Hindi Master Plan:** [`handover/MASTER_PLAN_HI.html`](./handover/MASTER_PLAN_HI.html)

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Current Content Status

| Content | Status | Source |
|---|---|---|
| **1,000 Sanskrit Names** | 1,000 / 1,000 pure-Unicode names mapped to Shlokas 1–183 | `data/names_1000.json` |
| **183 Shlokas** | 183 / 183 pure-Unicode Devanagari shlokas with clickable names | `data/shlokas_182.json` |
| **Hindi & English Meanings** | Names **1–65** verified (`1–5` include exact Bhaskararaya Hindi meanings); `66–1000` await clean Unicode source/OCR (avoided garbled PDF font mappings) | `data/names_1000.json` |
| **Keshadi-Pada Dhyana** | Complete 7-step reader + Chanchal Man prayer + Soundarya Lahari 27 + Sri Lalitananda Lahari (6-dialogue preview) | `data/dhyana.json` |
| **Audio & Video Assets** | Mapped for all 1,000 Orus Hindi MP3s in `scripts/drive_audio_map.json`; **not committed to Git** (stored on Google Drive / Cloudflare R2). Live Cloud Run bundle currently includes `0001–0050.mp3`, `keshadi_hi.mp3`, and `0001–0005.mp4`. | Google Drive → Cloudflare R2 |

## Media & CDN Configuration

Large binary audio/video files (`/public/audio/`, `/public/video/`) are excluded via `.gitignore` so this repository stays lightweight (~4 MB).

To stream all 1,000 audio files and videos in production:
1. Sync your Google Drive audio folder to a zero-egress bucket (e.g., Cloudflare R2) using [`scripts/sync_drive_audio_to_r2.sh`](./scripts/sync_drive_audio_to_r2.sh) and [`scripts/drive_audio_map.json`](./scripts/drive_audio_map.json).
2. Copy `.env.example` to `.env.local` (or set as a hosting env var) and configure:

```env
NEXT_PUBLIC_AUDIO_BASE_URL=https://pub-your-bucket.r2.dev
```

Expected file paths under the base URL:
- `/audio/hi/{0001..1000}.mp3` — Hindi Name + Meaning audio (Orus)
- `/audio/sa/{0001..1000}.mp3` — Sanskrit pronunciation (optional)
- `/audio/en/{0001..1000}.mp3` — English meaning (optional)
- `/video/hi/{0001..1000}.mp4` — Illustrated Dhyana videos per name
- `/audio/dhyana/keshadi_hi.mp3`, `/audio/dhyana/keshadi_en.mp3`
- `/audio/dhyana/lahari_hi.mp3`, `/audio/dhyana/lahari_en.mp3`

When `NEXT_PUBLIC_AUDIO_BASE_URL` is unset, `src/lib/audio.ts` serves bundled local files in `/public/audio/hi/0001..0050.mp3`, `/public/audio/dhyana/keshadi_hi.mp3`, and `/public/video/hi/0001..0005.mp4` when present, and falls back gracefully to Preview Mode otherwise.

## Key Files & Architecture

- `src/app/layout.tsx` — Root layout loading `Noto Sans Devanagari` and editorial fonts via Google Fonts stylesheet.
- `src/app/globals.css` — Morning Ivory & Dark Sanctuary themes, ambient `data-section` backgrounds, `.shloka-panel`, `.meaning-panel`, `.audible-cover-scrim`, and saffron pause tokens.
- `src/context/SanctuaryContext.tsx` — Client state (`localStorage`, zero login), language toggle (`हिं | EN`), theme, continuous playback, Media Session API, and `skipBy(-10/+10)`.
- `src/components/NameDetailSheet.tsx` — Audible-style full-screen player (`Player & Meaning` + `Chapters (Scroll 1–1000)` tabs, `Only Audio` / `Watch Video` mode buttons, zero jump-to-top).
- `src/components/HomeView.tsx`, `NamesView.tsx`, `DhyanaView.tsx`, `ProgressView.tsx` — Main editorial sections with exact numeric search and 7-step Dhyana reader.
- `src/lib/audio.ts`, `data.ts`, `storage.ts`, `tanpura.ts`, `types.ts` — Audio resolution, exact search, persistence, and offline Web Audio API `Sa–Pa–Sa` Tanpura synthesizer.
- `public/sw.js` — Service Worker (`CACHE_NAME = "sri-lalita-darshan-v5"`) bypassing `/audio/`, `/video/`, and Range requests.

## Pending Roadmap

- Connect Cloudflare R2 (`NEXT_PUBLIC_AUDIO_BASE_URL`) for all 1,000 MP3s and remaining videos (`0006–1000`).
- Import clean Unicode Hindi/English meanings for Names `66–1000`.
- Add remaining dialogues for *Sri Lalitananda Lahari* (currently 6-dialogue preview).
- Optional custom domain mapping.
- Open seva handover preparation (see [`DEDICATION.md`](./DEDICATION.md)).

## Offering

See [`DEDICATION.md`](./DEDICATION.md).
