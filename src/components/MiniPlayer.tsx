"use client";

import { ListMusic, Moon, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { useAudioProgress, useSanctuary } from "@/context/SanctuaryContext";
import { formatSeconds } from "@/lib/audio";

export function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    isPreviewMode,
    queue,
    sleepTimer,
    sleepRemainingSec,
    togglePlayPause,
    playNext,
    playPrev,
    closePlayer,
    setFocusOpen,
  } = useSanctuary();
  const { currentTime, duration } = useAudioProgress();

  if (!currentTrack) return null;

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="mini-player" role="region" aria-label="Now Playing">
      <div className="mini-player-inner">
        <div className="mini-progress-track">
          <div className="mini-progress-bar" style={{ width: `${pct}%` }} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "9px 10px 9px 14px",
            gap: 8,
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
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontSize: "0.94rem",
                color: "var(--ink)",
                lineHeight: 1.55,
                paddingTop: 2,
                fontWeight: 700,
              }}
            >
              <span
                className={`eq-bars ${isPlaying ? "" : "is-paused"}`}
                aria-hidden="true"
                style={{ color: isPlaying ? "var(--gold)" : "var(--mute)", height: 11, flexShrink: 0 }}
              >
                <span />
                <span />
                <span />
              </span>
              <span
                style={{
                  whiteSpace: "nowrap",
                  overflowX: "hidden",
                  overflowY: "visible",
                  textOverflow: "ellipsis",
                  display: "block",
                  paddingTop: 2,
                  lineHeight: 1.55,
                }}
              >
                {currentTrack.title}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.71rem",
                color: "var(--mute)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              <span>
                {currentTrack.subtitle}
                {isPreviewMode ? " · Preview" : ""}
              </span>
              {queue.length > 0 && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "var(--gold)", fontWeight: 700 }}>
                  <ListMusic size={11} />
                  {queue.length}
                </span>
              )}
              {sleepTimer !== "off" && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "var(--crimson-deep)", fontWeight: 700 }}>
                  <Moon size={11} />
                  {sleepTimer === "chapter" ? "1 Ch" : sleepRemainingSec !== null ? formatSeconds(sleepRemainingSec) : `${sleepTimer}m`}
                </span>
              )}
            </div>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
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
              className={isPlaying ? "btn-pause-saffron" : "mini-play-btn"}
              style={
                isPlaying
                  ? { width: 36, height: 36, padding: 0, borderRadius: "50%" }
                  : undefined
              }
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 1 }} />}
            </button>
            {(currentTrack.nameId || queue.length > 0) && (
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
              style={{ width: 28, height: 28, border: "none", background: "transparent" }}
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
