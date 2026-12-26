<div align="center">

<img src="public/images/hardik-patel.jpg" alt="Hardik Patel" width="110" style="border-radius: 50%;" />

# श्रीललिता दर्शन — Sri Lalita Darshan

**A serene, 100% free, ad-free, zero-paywall devotional Progressive Web App (PWA) for *Sri Lalita Sahasranama*, *Keshadi-Pada Dhyana*, *Sri Lalitananda Lahari*, and sacred Adi Shankaracharya Stotras.**

[![Live App](https://img.shields.io/badge/Live%20App-sri--lalita--darshan.pages.dev-9B1C24?style=for-the-badge)](https://sri-lalita-darshan.pages.dev/)
[![Cost](https://img.shields.io/badge/Hosting%20%26%20CDN-%E2%82%B90%20%2F%20%240%20Egress-B47B1B?style=for-the-badge)](https://sri-lalita-darshan.pages.dev/)
[![Open Seva](https://img.shields.io/badge/Offering-100%25%20Open%20Seva-2E7D32?style=for-the-badge)](./DEDICATION.md)

*Prepared & offered in selfless seva — **By Hardik Patel***

</div>

---

## Live Public App

- **Website / Installable PWA:** https://sri-lalita-darshan.pages.dev/
- **Zero Ads · Zero Popups · Zero Paywalls · Zero Mandatory Login**
- **Target Open-Seva Handover:** April 18, 2027 (see [`DEDICATION.md`](./DEDICATION.md))

---

## What Is Live & Verified

- **1,000 / 1,000 Sacred Sanskrit Names** verified against *Sri Lalita Sahasranama* (`183` pure-Unicode Devanagari shlokas).
- **1,000 / 1,000 Simple Devotional Hindi & English Meanings** respectfully inspired by **Acharya Bhaskararaya Makhin’s *Saubhagya Bhaskara* (1728 CE)**, written in gentle everyday Hindi (`By Hardik Patel`) along with *पाठ के समय ध्यान* contemplation cues.
- **1,026 Real Audio MP3s + 680 Dhyana MP4 Videos on Cloudflare R2 (`$0` Egress):**
  - `1,000 / 1,000` Orus Hindi MP3s (`/audio/hi/0001.mp3..1000.mp3`)
  - `680 / 680` Illustrated Dhyana MP4 Videos (`/video/hi/0001.mp4..0680.mp4`, exact `hasVideo: true` mapping)
  - `1` Original Pratah Keshadi-Pada Dhyana MP3 (`/audio/dhyana/keshadi_hi.mp3`)
  - `25` Sacred Stotra MP3s (6 Sanskrit Stotras, 5 Maa Lalita Devi Stotra Sangrah parts, 4 Tripurasundari Manasa Puja parts, 10 Shivananda Lahari parts)
- **Audible + Spotify Grade UX/UI:**
  - `1000 Names`: Resume card, highlighted Quick Scroll, 3 clear Mode Boxes (*Text Only* / *With Audio* / *With Video — Watch & Listen*), Audible player with `Only Audio` / conditional `Watch Video`, Soft Saffron `Pause`, `-10s/+10s`, Speed (`0.75x–1.25x`), **Sleep Timer**, **Up Next Queue**, **Personal Notes**, and `Chapters (1–1000)` with zero scroll jump.
  - `Dhyana`: 4-Box Dhyana Hub, continuous flowing PDF-style **Keshadi-Pada Dhyana**, all **24 Sri Lalitananda Lahari dialogues**, 6 Prayers with **Sanskrit Only / Meaning Only / Both** toggle, **Tanpura Drone (`🪕`) + Volume Slider**, and **25-Track Stotra Audio Library**.
  - **Optional Cross-Device Sync (Firebase Spark Free Tier):** 100% open & zero-login reading via `localStorage`; optional Google Sign-In strictly for syncing bookmarks, progress, streaks, notes, and custom playlists ([`firestore.rules`](./firestore.rules)).

---

## Local Development & 1-Line Media Migration

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_AUDIO_BASE_URL=https://<your-r2-or-cdn-domain>
npm install --legacy-peer-deps
npm run dev
```

For full architecture, Drive catalog, and handover documentation, see:
- [`DEDICATION.md`](./DEDICATION.md)
- [`docs/AI_HANDOVER_AND_CLOUDFLARE.md`](./docs/AI_HANDOVER_AND_CLOUDFLARE.md)
- [`handover/DRIVE_CATALOG.md`](./handover/DRIVE_CATALOG.md)
