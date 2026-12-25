# Google Drive Asset Catalog — Sri Lalita Darshan

All heavy media assets (audio MP3s, Dhyana MP4 videos, and large scanned classical books) stay securely in Google Drive rather than Git. This catalog lists every verified Drive File/Folder ID so the next AI assistant with Drive access can fetch or migrate assets immediately.

*(No credentials or private personal files are included here.)*

---

## 1. Audio & Video Folders (For Cloudflare R2 Migration)

| Asset | Google Drive ID | Size / Count | Notes |
|---|---|---|---|
| **Audio of Lalita Sahasranama** (Orus Hindi MP3s) | `1V4ntah4XKqh1alnjRMf05_yDpRhZ2gfI` | 1,000 MP3s (`~509.6 MB`) | Mapped 1:1 to `0001.mp3..1000.mp3` in [`scripts/drive_audio_map.json`](../scripts/drive_audio_map.json) |
| **Dhyana Videos** (Illustrated MP4 per name) | `1U-4DnNYoRyd7fuMvK5WGoeKOAodpP-AU` | 20+ MP4s visible (`~3.6–6.4 MB` each) | Sample `0001–0005.mp4` bundled in live Cloud Run; full listing of 20 videos in [`source_texts/drive_videos_sample_list.json`](./source_texts/drive_videos_sample_list.json) |
| **Pratah Keshadi-Pada Dhyana Audio (`keshadi_hi.mp3`)** | `1X7UPSoD_mC_zhLnqmdMpAuaIqevoHplH` | `5.37 MB` | Currently bundled in live Cloud Run |
| **Shivananda Lahari** (Folder — Docs + Hindi MP3s 1–100) | `1UwPRPXfVcU4srENWHhmPZ_nt6z1tRqUe` | 10 Docs + 10 MP3s | Future expansion stotra section |

---

## 2. Source Text Docs (Pure Unicode)

| Asset | Google Drive ID | Notes |
|---|---|---|
| `maa lalit 1000 names` (Google Doc) | `1ff9Itzsg5QVfinL73yP7hN0WEAzdRRy2VVMGXbeLtGQ` | Pure-Unicode 183 shlokas — exported copy in [`source_texts/maa_lalit_1000_names_shlokas.txt`](./source_texts/maa_lalit_1000_names_shlokas.txt) |
| `1 to 5 Lalita Sahasranama.txt` | `1MlnfyrG-eLGGWe8xWwI8SyXWhLflvlK6` | Exact Bhaskararaya Hindi meanings for Names 1–5 — copy in [`source_texts/1_to_5_Bhaskararaya_Hindi.txt`](./source_texts/1_to_5_Bhaskararaya_Hindi.txt) |

---

## 3. Small PDFs (Already Mirrored in `handover/pdfs/`)

You do **not** need to re-download these from Drive — they are already committed right here inside [`handover/pdfs/`](./pdfs/):

- `Sri_Lalita_Dainik_Pratah_Keshadi_Pada_Dhyana_Final.pdf` (`349 KB`, Drive ID `1TOnmW1U5Yv9CXyPTol8HA1YtOMJ99Og6`)
- `Chanchal_Man_Samarpan_Evam_Kshama_Prarthana.pdf` (`278 KB`, Drive ID `1HzLyeOdymwdGo25EJIdLMcTndeEznXj2`)
- `Soundarya_Lahari_Bhakti_Prarthana_Sangrah_43_to_103_Updated.pdf` (`110 KB`, Drive ID `1nR1ZE6pSlb3P5PIWf6sley2U-JMnB2j2`)
- `Soundarya_Lahari_Shloka_27_Maa_Lalita_Manas_Puja_Refined.pdf` (`46 KB`, Drive ID `1DVwZGRkT1f2-k9i_bIjA0yY8x970bQRN`)
- `Soundarya_Lahari_Shloka_27_Maa_Lalita_Prarthana_Simple.pdf` (`36 KB`, Drive ID `1GTJHMgqXLIKhrNEAq443x_dqxxe-UHk5`)
- `Soundarya_Lahari_Ep15_18_Bhakti_Prarthana_Sangrah.pdf` (`72 KB`, Drive ID `1ec-EVbvKAgjYuk_NLBzud2czGOWISpci`)
- `Lalita_Pancharatnam_Sanskrit_Hindi.pdf` (`497 KB`, Drive ID `1Ft5Pw-MCkHqP56ZkgluhGJMbsBal34JO`)
- `maa_bhagwati_prarthana.pdf` (`123 KB`, Drive ID `1WszKjj2XyBEvnnNF3oMOtkmInrcjyQNr`)
- `devi_bhakti_stotra_pustika.pdf` (`347 KB`, Drive ID `1Gv2ptlKVpd7pIJBk1wyTCl6r1sKvJbDt`)
- `Sri_Lalita_Sahasranama_1000_Names_Compact_2Col_Hindi.pdf` (`429 KB`, Drive ID `18XpHif2Fs5cvUvAjDmZm1DqsoZhghbBJ`)
- **All 20 Chunk PDFs (`1–50` through `951–1000`)** inside [`handover/pdfs/sahasranama_chunks/`](./pdfs/sahasranama_chunks/)

> **CRITICAL NOTE ON PDF EXTRACTION:** The Sahasranama chunk PDFs (`1_to_50` through `951_to_1000`) and `Compact_2Col_Hindi.pdf` use subsetted ReportLab font `ToUnicode` tables. Standard `pdftotext` / `PyMuPDF` extraction scrambles Devanagari matras (e.g., `ल लता` instead of `ललिता`). **Use Vision OCR / Gemini multimodal page reading** (or clean Unicode Docs) to extract verified Hindi meanings for Names `66–1000`. Never commit garbled Devanagari text!

---

## 4. Large Classical Reference Books (Drive Only — Not in Git)

| Book | Google Drive ID | Size |
|---|---|---|
| `Lalita Sahasranama - Saubhagya Bhaskara (Bhaskararaya, Hindi, Chaukhamba).pdf` | `1kaZ3L38BtEntufzSbAvqBcvyGgZkaRN7` | `344 MB` |
| `Lalitopakhyana - Brahmanda Purana Uttara Bhaga (Adhyaya 1-44).pdf` | `1EqLbm0xQyyVYoK0K-7PvMkyBd_XSTN_y` | `289 MB` |
| `Lalita Sahasranama - Hindi Tika Sahit (Pt. Haridutta Shastri, 1954).pdf` | `18CzLliCjB3UpbMWjvsf-dH4eM1s4l52z` | `93 MB` |
| `Lalita Trishati Bhashya - Sanskrit with Hindi Meaning.pdf` | `1ioj0G2gSyMQ6qdvmcGNTSZ6ujYrewRNq` | `15 MB` |
| `Shivananda Lahari - Sanskrit with Hindi Meaning.pdf` | `1Prl2_iU0-w00qnHTTqk-oUL1PXrWfkNc` | `25 MB` |
| `Saundarya Lahari - Hindi Anuvad - Swami Vishnu Teertha - 1949 (PDF with text).pdf` | `1vWzuQ8_fiBFDO_KpYzPNeZBI39TaVodB` | `17 MB` |
| `1_Adi_Shankaracharya_Lalita_Devi_Shiv_Complete_Pooja_Book.pdf` | `1k3shbQGArPCF9C8Evwvtd_mzpDuyszh-` | `1.6 MB` |
| `2_Maa_Lalita_Devi_Stotra_Sangrah_Adi_Shankaracharya.pdf` | `13xxWn87zKRK2nTBlgfZvugKXXnxLTXN5` | `1.2 MB` |
| `3_Bhagwan_Shiv_Stotra_Sangrah_Adi_Shankaracharya.pdf` | `1P-OzEk9kruemCgjpCUEneE38oQb_-9RY` | `1.1 MB` |
| `Tripurasundari Manasa Puja Stotram.pdf` | `1kEGJZlCfN7wlJveOoKqAMgVjl_9Dh-1x` | `1.1 MB` |

---

## 5. Shivananda Lahari Individual Google Docs & Hindi MP3s (Optional Future Tab)

- `1–10`: Doc `1ee6zyZKfSuiXpY1izSU7v0NFK9UHzcyyVPsn2SyNDh4` | MP3 `1YvEenTk8C3bqduob4zWPyADfOcV-JJV1`
- `11–20`: Doc `1AUZOVGKbS4X04cEQZhk2B0M6Gmv6M2PIUhRzbpo-uZ8` | MP3 `1cJHgRAwi8V0ZHyw6NnWLJQsesrKSmenl`
- `21–30`: Doc `1XDcygqzg7-6OuhIALWvhZq_1_anlOEvN3FY5x92b_Mw` | MP3 `11GtznTKnr6V6Mpa4_HMIir5G23qxl7ae`
- `31–40`: Doc `1QjmnBoEVfkRtfsZFOfukUQoV3ep3yd0R91XLRm6jgfM` | MP3 `152f5fMX06rbUDGcz-VwbBk5RquLINF3M`
- `41–50`: Doc `1Nm7ndMZXEnbtKnWvrU2bpc1DRXweyCuPeaHjdpCJ7d4` | MP3 `1iz5UbJTshgplXUJJYKFV5cZEmgovjdyR`
- `51–60`: Doc `1AUG92hGAwo4MCk8kHREX4GlOHTOCRhvNOss3vW_F5QI` | MP3 `1CZXcX7WZd8nc45DGihdvV1Vk9QHNjiU6`
- `61–70`: Doc `1DimOg4P0vMYCqlOtyEGnOp9xfafRjIUWZ9U-vY0Tp1Y` | MP3 `17Ufi6H5HX-WFJnTJb-KR82nQ34Bj1KIi`
- `71–80`: Doc `1sw2ENUvFXOZebxwu0kbIuuSM3f2LEXfzDM1RTvMAppo` | MP3 `1tWu8vzRF_M5fLNqZZrGtKtDYzTS6tmg0`
- `81–90`: Doc `1hdAOfrPvpb_cfAztkad_2I7BBaIJXt0Mh-g3orxyPqE` | MP3 `1xGj4d90y2hxBgdibYtA47p36m85W4uiC`
- `91–100`: Doc `1SOPI65jKjjFqdk05xUCNRJkH7-hyqI-M8k73ktpx2Wc` | MP3 `1TQOOEIa7h5HWqBfsa2WR3C06f_FPose6`
