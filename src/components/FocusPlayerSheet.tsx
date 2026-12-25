"use client";

import { ChevronDown, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { formatSeconds } from "@/lib/audio";
import { getNameById } from "@/lib/data";

const SPEEDS = [0.75, 1, 1.25];

export function FocusPlayerSheet() {
  const {
    focusOpen,
    setFocusOpen,
    currentTrack,
    isPlaying,
    isPreviewMode,
    currentTime,
    duration,
    playbackRate,
    setPlaybackRate,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
    tanpuraOn,
    toggleTanpura,
    tanpuraVolume,
    setTanpuraVolume,
    lang,
  } = useSanctuary();

  if (!focusOpen) return null;

  const activeName = currentTrack?.nameId ? getNameById(currentTrack.nameId) : undefined;

  return (
    <div className="focus-overlay" role="dialog" aria-modal="true" aria-label="Focus Sanctuary Mode">
      <img
        src="/images/lahari-dark.jpg"
        alt=""
        className="focus-bg-img"
      />

      {/* Top row */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          maxWidth: 640,
          width: "100%",
          margin: "0 auto",
        }}
      >
        <button
          type="button"
          id="btn-focus-close"
          onClick={() => setFocusOpen(false)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(212,175,55,0.28)",
            color: "#EDE5DC",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: "0.8rem",
            cursor: "pointer",
          }}
        >
          <ChevronDown size={16} />
          Close Focus Mode
        </button>

        <span
          className="font-mono-label"
          style={{ fontSize: "0.72rem", color: "#D4AF37", letterSpacing: "0.08em" }}
        >
          SANCTUARY MODE
        </span>
      </div>

      {/* Center breathing meditation visual & active sacred text */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          maxWidth: 520,
          width: "100%",
          margin: "0 auto",
          gap: 24,
          padding: "20px 0",
        }}
      >
        <div className="focus-breath-ring">
          <svg width="88" height="88" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="28" stroke="#D4AF37" strokeWidth="0.9" opacity="0.7" />
            <polygon points="32,10 50,42 14,42" stroke="#D4AF37" strokeWidth="1" fill="none" opacity="0.85" />
            <polygon points="32,54 14,22 50,22" stroke="#D4AF37" strokeWidth="1" fill="none" opacity="0.65" />
            <circle cx="32" cy="32" r="2.8" fill="#D4AF37" />
          </svg>
        </div>

        <div>
          <h2
            className="font-sacred"
            style={{
              fontSize: "clamp(1.65rem, 4.4vw, 2.3rem)",
              fontWeight: 600,
              color: "#F5ECE2",
              margin: "0 0 8px",
              lineHeight: 1.35,
            }}
          >
            {activeName ? activeName.sanskrit : currentTrack?.title ?? "Silent Contemplation"}
          </h2>
          {activeName && (
            <p
              style={{
                fontSize: "0.88rem",
                color: "#D4AF37",
                margin: "0 0 14px",
                letterSpacing: "0.02em",
              }}
            >
              #{activeName.id} · {activeName.iast}
            </p>
          )}
          <p
            className={lang === "hi" ? "font-dev" : ""}
            style={{
              fontSize: "0.98rem",
              lineHeight: 1.72,
              color: "#CFC5B9",
              margin: 0,
            }}
          >
            {activeName
              ? lang === "hi"
                ? activeName.hindiMeaning
                : activeName.englishMeaning
              : "Close your eyes, soften the breath, and rest gently in the warmth of Mother’s presence."}
          </p>
        </div>
      </div>

      {/* Bottom controls + Tanpura Drone */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: 480,
          width: "100%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {currentTrack && (
          <>
            <div>
              <input
                type="range"
                className="sanctuary-range"
                min={0}
                max={Math.max(1, duration)}
                step={0.5}
                value={Math.min(currentTime, duration)}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Seek audio position"
                style={{ accentColor: "#D4AF37" }}
              />
              <div
                className="font-mono-label"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.72rem",
                  color: "#9A9086",
                  marginTop: 6,
                }}
              >
                <span>{formatSeconds(currentTime)}</span>
                <span>
                  {isPreviewMode ? "Preview Audio" : "Original Audio"}
                </span>
                <span>{formatSeconds(duration)}</span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 24,
              }}
            >
              <button
                type="button"
                onClick={playPrev}
                disabled={!currentTrack.nameId}
                aria-label="Previous"
                style={{
                  background: "none",
                  border: "none",
                  color: currentTrack.nameId ? "#EDE5DC" : "#554D47",
                  cursor: currentTrack.nameId ? "pointer" : "default",
                }}
              >
                <SkipBack size={24} />
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? "Pause" : "Play"}
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: "50%",
                  border: "none",
                  background: "#D4AF37",
                  color: "#14110E",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "0 12px 30px rgba(212,175,55,0.28)",
                }}
              >
                {isPlaying ? <Pause size={26} /> : <Play size={26} style={{ marginLeft: 2 }} />}
              </button>

              <button
                type="button"
                onClick={playNext}
                disabled={!currentTrack.nameId}
                aria-label="Next"
                style={{
                  background: "none",
                  border: "none",
                  color: currentTrack.nameId ? "#EDE5DC" : "#554D47",
                  cursor: currentTrack.nameId ? "pointer" : "default",
                }}
              >
                <SkipForward size={24} />
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPlaybackRate(s)}
                  className="font-mono-label"
                  style={{
                    borderRadius: 999,
                    border: "1px solid rgba(212,175,55,0.28)",
                    background:
                      playbackRate === s ? "rgba(212,175,55,0.2)" : "transparent",
                    color: playbackRate === s ? "#E4C55F" : "#9A9086",
                    fontSize: "0.74rem",
                    padding: "4px 12px",
                    cursor: "pointer",
                  }}
                >
                  {s}x
                </button>
              ))}
            </div>
          </>
        )}

        {/* Tanpura drone bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            borderRadius: 16,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(212,175,55,0.22)",
          }}
        >
          <button
            type="button"
            id="btn-focus-tanpura"
            onClick={toggleTanpura}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "none",
              border: "none",
              color: tanpuraOn ? "#E4C55F" : "#CFC5B9",
              fontSize: "0.84rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {tanpuraOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            Tanpura Drone {tanpuraOn ? "ON" : "OFF"}
          </button>
          <input
            type="range"
            min={0.02}
            max={0.22}
            step={0.01}
            value={tanpuraVolume}
            onChange={(e) => setTanpuraVolume(Number(e.target.value))}
            aria-label="Tanpura drone volume"
            className="sanctuary-range"
            style={{ flex: 1 }}
          />
        </div>
      </div>
    </div>
  );
}
