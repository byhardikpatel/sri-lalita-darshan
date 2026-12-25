"use client";

import { Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";

export function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    isPreviewMode,
    togglePlayPause,
    playNext,
    playPrev,
    closePlayer,
    setFocusOpen,
  } = useSanctuary();

  if (!currentTrack) return null;

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="mini-player" role="region" aria-label="Audio Player">
      <div className="mini-player-inner">
        <div className="mini-progress-track">
          <div className="mini-progress-bar" style={{ width: `${pct}%` }} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "9px 12px 9px 16px",
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={() => setFocusOpen(true)}
            style={{
              flex: 1,
              minWidth: 0,
              background: "none",
              border: "none",
              padding: 0,
              textAlign: "left",
              cursor: "pointer",
            }}
            id="btn-expand-focus-player"
          >
            <div
              className="font-sacred"
              style={{
                fontSize: "0.95rem",
                color: "var(--ink)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                lineHeight: 1.25,
              }}
            >
              {currentTrack.title}
            </div>
            <div
              style={{
                fontSize: "0.72rem",
                color: "var(--mute)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {currentTrack.subtitle}
              {isPreviewMode ? " · Preview" : " · Original Audio"}
            </div>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {currentTrack.nameId && (
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32, border: "none", background: "transparent" }}
                onClick={playPrev}
                aria-label="Previous name"
                id="btn-mini-prev"
              >
                <SkipBack size={16} />
              </button>
            )}
            <button
              type="button"
              id="btn-mini-play-pause"
              className="mini-play-btn"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 1 }} />}
            </button>
            {currentTrack.nameId && (
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32, border: "none", background: "transparent" }}
                onClick={playNext}
                aria-label="Next name"
                id="btn-mini-next"
              >
                <SkipForward size={16} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              style={{ width: 30, height: 30, border: "none", background: "transparent" }}
              onClick={closePlayer}
              aria-label="Close player"
              id="btn-mini-close"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
