#!/usr/bin/env bash
# Helper script: downloads all 1,000 Orus Hindi MP3s from Google Drive using scripts/drive_audio_map.json
# and stages them with standardized filenames (0001.mp3 .. 1000.mp3) ready for Cloudflare R2 upload.
#
# Usage:
#   ./scripts/sync_drive_audio_to_r2.sh /path/to/staging_dir
#
# Then upload to R2 (e.g., via rclone or wrangler):
#   rclone copy /path/to/staging_dir/hi r2:sri-lalita-darshan/audio/hi --progress

set -euo pipefail

OUT_DIR="${1:-./audio_staging}/hi"
mkdir -p "$OUT_DIR"

python3 - "$OUT_DIR" <<'PY'
import json, os, subprocess, sys

out_dir = sys.argv[1]
mapping = json.load(open("scripts/drive_audio_map.json", encoding="utf-8"))
total = len(mapping)
for i, (code, info) in enumerate(sorted(mapping.items()), 1):
    dest = os.path.join(out_dir, f"{code}.mp3")
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        continue
    print(f"[{i}/{total}] Downloading {info['driveFileName']} -> {dest}")
    subprocess.run(
        ["gdrive", "readonly", "download", info["driveFileId"], "--out", dest],
        check=True,
    )
print(f"Done. Staged {total} files in {out_dir}")
PY
