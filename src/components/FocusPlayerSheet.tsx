"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronDown,
  ListMusic,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAudioProgress, useSanctuary } from "@/context/SanctuaryContext";
import { formatSeconds } from "@/lib/audio";
import { getOrCreateAudioAnalyser, sampleVocalEnergy } from "@/lib/audioReactive";
import { NAMES_DATA, getNameById, useDataReady } from "@/lib/data";
import type { SleepTimerOption } from "@/lib/types";
import { DownloadButton } from "./DownloadButton";

const SriChakraAmbient = dynamic(
  () => import("./SriChakraAmbient").then((m) => m.SriChakraAmbient),
  { ssr: false }
);

const GoldenEmbersCanvas = dynamic(
  () => import("./GoldenEmbersCanvas").then((m) => m.GoldenEmbersCanvas),
  { ssr: false }
);

const SPEEDS = [0.75, 0.85, 1, 1.15, 1.25];
const SLEEP_OPTIONS: { id: SleepTimerOption; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "5", label: "5m" },
  { id: "15", label: "15m" },
  { id: "30", label: "30m" },
  { id: "chapter", label: "End of Chapter" },
];

export function FocusPlayerSheet() {
  const {
    focusOpen,
    setFocusOpen,
    currentTrack,
    isPlaying,
    isPreviewMode,
    playbackRate,
    setPlaybackRate,
    togglePlayPause,
    playNext,
    playPrev,
    playFromHere,
    seekTo,
    skipBy,
    queue,
    removeFromQueue,
    clearQueue,
    sleepTimer,
    sleepRemainingSec,
    setSleepTimer,
    tanpuraOn,
    toggleTanpura,
    tanpuraVolume,
    setTanpuraVolume,
    getAudioElement,
    lang,
  } = useSanctuary();
  const { currentTime, duration } = useAudioProgress();

  useDataReady("names");
  const [panelTab, setPanelTab] = useState<"focus" | "queue">("focus");
  const [openMenu, setOpenMenu] = useState<"none" | "speed" | "sleep">("none");
  const [useCssFallback, setUseCssFallback] = useState(true);
  const binduGlowRef = useRef<HTMLDivElement | null>(null);

  // Calm Audio-Reactive Bindu Glow via AnalyserNode (fftSize 128, lerp 0.08) with automatic CSS 4s breathing fallback
  useEffect(() => {
    if (!focusOpen || !isPlaying) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const audioEl = getAudioElement();
    const handle = !isPreviewMode ? getOrCreateAudioAnalyser(audioEl) : null;
    if (!handle) {
      setUseCssFallback(true);
      return;
    }

    setUseCssFallback(false);
    let rafId = 0;
    let smoothed = 0;

    const tick = () => {
      rafId = 0;
      if (document.visibilityState === "hidden") return;
      const raw = sampleVocalEnergy(handle);
      smoothed = smoothed * 0.92 + raw * 0.08;
      if (binduGlowRef.current) {
        const scale = 1 + smoothed * 0.14;
        const opacity = 0.28 + smoothed * 0.44;
        binduGlowRef.current.style.transform = `scale(${scale.toFixed(3)})`;
        binduGlowRef.current.style.opacity = opacity.toFixed(3);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [focusOpen, isPlaying, isPreviewMode, getAudioElement]);

  if (!focusOpen) return null;

  const activeName = currentTrack?.nameId ? getNameById(currentTrack.nameId) : undefined;
  const autoUpNext = activeName
    ? Array.from({ length: 5 }, (_, i) => NAMES_DATA[(activeName.id + i) % NAMES_DATA.length])
    : [];
  const sleepSummary =
    sleepTimer === "off"
      ? "Off"
      : sleepTimer === "chapter"
      ? "1 Ch"
      : sleepRemainingSec !== null
      ? formatSeconds(sleepRemainingSec)
      : `${sleepTimer}m`;

  return (
    <div className="focus-overlay" role="dialog" aria-modal="true" aria-label="Now Playing & Focus Sanctuary">
      {/* Famous Home Screen Maa Lalita Photo Backdrop — 100% Sharp, Zero Blur */}
      <img
        src="/images/maa-lalita-darshan.webp"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center top",
          filter: "none",
          opacity: 0.94,
          pointerEvents: "none",
        }}
      />
      {/* Smooth Dark-Maroon/Obsidian Bottom Vignette Scrim (Keeps Maa's Face Clear at Top) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(16, 7, 10, 0.18) 0%, rgba(18, 8, 11, 0.58) 48%, rgba(13, 6, 8, 0.94) 75%, #0D0608 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Subtle Top-Edge Dark Scrim ONLY over top 84px for High-Visibility Top Pills */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 84,
          background:
            "linear-gradient(to bottom, rgba(13, 6, 8, 0.72) 0%, rgba(13, 6, 8, 0.22) 60%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Ambient Sri Chakra (14% opacity) + Lazy Golden Diya Embers + Audio-Reactive Bindu Halo */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          overflow: "hidden",
          zIndex: 1,
        }}
      >
        <SriChakraAmbient
          mode="ambient"
          opacity={0.14}
          style={{ width: "min(86vw, 430px)", height: "auto" }}
        />
        <div
          ref={binduGlowRef}
          className={`focus-bindu-reactive-halo ${isPlaying && useCssFallback ? "is-css-breathing" : ""}`}
        />
      </div>
      <GoldenEmbersCanvas style={{ zIndex: 1 }} />

      {/* Top row — High-Visibility Dark Frosted-Glass Pills */}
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
          gap: 10,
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
            background: "rgba(18, 8, 11, 0.80)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(245, 211, 122, 0.55)",
            color: "#FFFDF5",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: "0.8rem",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.45)",
          }}
        >
          <ChevronDown size={16} />
          Close
        </button>

        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            onClick={() => setPanelTab("focus")}
            className="font-mono-label"
            style={{
              borderRadius: 999,
              border: panelTab === "focus" ? "1px solid #FDE047" : "1px solid rgba(245, 211, 122, 0.55)",
              background:
                panelTab === "focus"
                  ? "linear-gradient(135deg, #EAB308 0%, #D97706 100%)"
                  : "rgba(18, 8, 11, 0.80)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              color: panelTab === "focus" ? "#1A0B0E" : "#FFFDF5",
              padding: "7px 14px",
              fontSize: "0.74rem",
              cursor: "pointer",
              fontWeight: 800,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.45)",
            }}
          >
            Focus
          </button>
          <button
            type="button"
            id="btn-focus-queue-tab"
            onClick={() => setPanelTab("queue")}
            className="font-mono-label"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              borderRadius: 999,
              border: panelTab === "queue" ? "1px solid #FDE047" : "1px solid rgba(245, 211, 122, 0.55)",
              background:
                panelTab === "queue"
                  ? "linear-gradient(135deg, #EAB308 0%, #D97706 100%)"
                  : "rgba(18, 8, 11, 0.80)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              color: panelTab === "queue" ? "#1A0B0E" : "#FFFDF5",
              padding: "7px 14px",
              fontSize: "0.74rem",
              cursor: "pointer",
              fontWeight: 800,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.45)",
            }}
          >
            <ListMusic size={13} />
            Up Next {queue.length > 0 ? `(${queue.length})` : ""}
          </button>
        </div>
      </div>

      {/* Center Content: Unobstructed Darshan at Top + Soft White-Gold Glowing Title & Meaning at Bottom */}
      {panelTab === "focus" ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            textAlign: "center",
            maxWidth: 520,
            width: "100%",
            margin: "0 auto",
            padding: "12px 0 10px",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: 18,
              background: "rgba(13, 6, 8, 0.44)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              border: "1px solid rgba(245, 211, 122, 0.20)",
            }}
          >
            <h2
              className="font-sacred"
              style={{
                fontSize: "clamp(1.6rem, 4.6vw, 2.25rem)",
                fontWeight: 700,
                color: "#FFFDF5",
                margin: "0 0 4px",
                lineHeight: 1.4,
                textShadow: "0 0 14px rgba(253, 224, 71, 0.45), 0 1px 6px rgba(0, 0, 0, 0.85)",
              }}
            >
              {activeName ? activeName.sanskrit : currentTrack?.title ?? "Silent Contemplation"}
            </h2>
            {activeName && (
              <p
                style={{
                  fontSize: "0.86rem",
                  color: "#FDE68A",
                  margin: "0 0 10px",
                  letterSpacing: "0.02em",
                  fontWeight: 600,
                  textShadow: "0 0 10px rgba(253, 224, 71, 0.35), 0 1px 4px rgba(0, 0, 0, 0.85)",
                }}
              >
                #{activeName.id} · {activeName.iast}
              </p>
            )}
            <p
              className={lang === "hi" ? "font-dev" : ""}
              style={{
                fontSize: "0.96rem",
                lineHeight: 1.72,
                color: "#FFFDF5",
                margin: 0,
                textShadow: "0 0 14px rgba(253, 224, 71, 0.45), 0 1px 6px rgba(0, 0, 0, 0.85)",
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
      ) : (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            flex: 1,
            maxWidth: 520,
            width: "100%",
            margin: "14px auto",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className="font-mono-label" style={{ fontSize: "0.74rem", color: "#DFBC4A", fontWeight: 700 }}>
              CUSTOM UP NEXT QUEUE ({queue.length})
            </span>
            {queue.length > 0 && (
              <button
                type="button"
                onClick={clearQueue}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  background: "none",
                  border: "none",
                  color: "#E8924C",
                  fontSize: "0.76rem",
                  cursor: "pointer",
                }}
              >
                <Trash2 size={13} />
                Clear
              </button>
            )}
          </div>

          {queue.length === 0 ? (
            <div
              style={{
                padding: "14px 16px",
                borderRadius: 14,
                background: "rgba(255,255,255,0.05)",
                color: "#ABA095",
                fontSize: "0.84rem",
              }}
            >
              No custom chapters queued yet. Tap <strong>+ Queue</strong> on any name to build your own listening flow.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {queue.map((nid, idx) => {
                const nm = getNameById(nid);
                if (!nm) return null;
                return (
                  <div
                    key={`${nid}-${idx}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(212,175,55,0.2)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        removeFromQueue(idx);
                        playFromHere(nm.id);
                      }}
                      style={{
                        flex: 1,
                        textAlign: "left",
                        background: "none",
                        border: "none",
                        color: "#F5ECE2",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <div className="font-sacred" style={{ fontSize: "1.02rem" }}>
                        {nm.id}. {nm.sanskrit}
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "#B8ADA1" }}>{nm.iast}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromQueue(idx)}
                      aria-label="Remove from queue"
                      style={{
                        background: "none",
                        border: "none",
                        color: "#B8ADA1",
                        cursor: "pointer",
                      }}
                    >
                      <X size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {autoUpNext.length > 0 && (
            <>
              <div className="font-mono-label" style={{ fontSize: "0.72rem", color: "#9A9086", marginTop: 6 }}>
                CONTINUOUS FLOW NEXT
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {autoUpNext.map((nm) => (
                  <button
                    key={nm.id}
                    type="button"
                    onClick={() => playFromHere(nm.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 12px",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "#E8DFD5",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <div>
                      <div className="font-sacred" style={{ fontSize: "0.98rem" }}>
                        {nm.id}. {nm.sanskrit}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#9A9086" }}>{nm.iast}</div>
                    </div>
                    <Play size={14} color="#DFBC4A" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Bottom controls + Sleep Timer + Tanpura Drone */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: 480,
          width: "100%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {currentTrack && (() => {
          const safeDur = Math.max(1, duration);
          const pct = Math.min(100, Math.max(0, (currentTime / safeDur) * 100));
          const tanpuraPct = Math.min(100, Math.max(0, ((tanpuraVolume - 0.02) / 0.20) * 100));
          return (
          <>
            {/* Luminous Serpentine / Cobra-Wave Audio Seek Bar (44px touch hit area) */}
            <div>
              <div style={{ position: "relative", height: 44, display: "flex", alignItems: "center" }}>
                {/* Visible unplayed warm translucent gold rail */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    height: 4,
                    borderRadius: 999,
                    background: "rgba(245, 211, 122, 0.28)",
                  }}
                />
                {/* Played luminous SVG serpentine wave (clipped cleanly to progress %) */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: 0,
                    width: `${pct}%`,
                    height: 22,
                    overflow: "hidden",
                    pointerEvents: "none",
                  }}
                >
                  <svg
                    width="540"
                    height="22"
                    viewBox="0 0 540 22"
                    preserveAspectRatio="none"
                    style={{
                      display: "block",
                      filter: "drop-shadow(0 0 6px rgba(245, 158, 11, 0.7))",
                    }}
                  >
                    <defs>
                      <linearGradient id="serpentineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FDE047" />
                        <stop offset="55%" stopColor="#F59E0B" />
                        <stop offset="100%" stopColor="#E11D48" />
                      </linearGradient>
                    </defs>
                    <path
                      className={`serpentine-wave-path ${isPlaying ? "" : "is-paused"}`}
                      d="M 0 11 Q 8 5, 16 11 T 32 11 T 48 11 T 64 11 T 80 11 T 96 11 T 112 11 T 128 11 T 144 11 T 160 11 T 176 11 T 192 11 T 208 11 T 224 11 T 240 11 T 256 11 T 272 11 T 288 11 T 304 11 T 320 11 T 336 11 T 352 11 T 368 11 T 384 11 T 400 11 T 416 11 T 432 11 T 448 11 T 464 11 T 480 11 T 496 11 T 512 11 T 528 11 T 544 11 T 560 11 T 576 11"
                      fill="none"
                      stroke="url(#serpentineGrad)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                {/* Luminous golden-crimson cobra-crest orb thumb */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: `calc(${pct}% - 8px)`,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "radial-gradient(circle at 38% 35%, #FDE047 0%, #F59E0B 52%, #E11D48 100%)",
                    border: "2px solid #FDE047",
                    boxShadow: "0 0 12px rgba(253, 224, 71, 0.85), 0 0 20px rgba(225, 29, 72, 0.45)",
                    pointerEvents: "none",
                  }}
                />
                {/* 44px-tall invisible interactive range input for buttery touch/mouse scrubbing */}
                <input
                  type="range"
                  min={0}
                  max={safeDur}
                  step={0.5}
                  value={Math.min(currentTime, safeDur)}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  aria-label="Seek audio position"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: 44,
                    opacity: 0,
                    cursor: "pointer",
                    margin: 0,
                  }}
                />
              </div>
              <div
                className="font-mono-label"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.74rem",
                  color: "#E8DCC8",
                  marginTop: -2,
                }}
              >
                <span>{formatSeconds(currentTime)}</span>
                <span style={{ color: "#F5D37A" }}>
                  {isPreviewMode ? "Preview Audio" : currentTrack.subtitle || "Audio Recitation"}
                </span>
                <span>{formatSeconds(duration)}</span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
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
                  color: currentTrack.nameId ? "#FAF4E8" : "#6B575B",
                  cursor: currentTrack.nameId ? "pointer" : "default",
                }}
              >
                <SkipBack size={22} />
              </button>

              <button
                type="button"
                onClick={() => skipBy(-10)}
                aria-label="Rewind 10s"
                style={{ background: "none", border: "none", color: "#FAF4E8", cursor: "pointer" }}
              >
                <RotateCcw size={20} />
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? "Pause" : "Play"}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  border: "1.5px solid rgba(253, 224, 71, 0.55)",
                  background: isPlaying
                    ? "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)"
                    : "linear-gradient(135deg, #F6D365 0%, #D97706 100%)",
                  color: "#170B0E",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "0 0 24px rgba(245, 158, 11, 0.45), 0 10px 26px rgba(0, 0, 0, 0.5)",
                }}
              >
                {isPlaying ? <Pause size={26} /> : <Play size={26} style={{ marginLeft: 2 }} />}
              </button>

              <button
                type="button"
                onClick={() => skipBy(10)}
                aria-label="Forward 10s"
                style={{ background: "none", border: "none", color: "#FAF4E8", cursor: "pointer" }}
              >
                <RotateCw size={20} />
              </button>

              <button
                type="button"
                onClick={playNext}
                disabled={!currentTrack.nameId && queue.length === 0}
                aria-label="Next"
                style={{
                  background: "none",
                  border: "none",
                  color: currentTrack.nameId || queue.length > 0 ? "#FAF4E8" : "#6B575B",
                  cursor: currentTrack.nameId || queue.length > 0 ? "pointer" : "default",
                }}
              >
                <SkipForward size={22} />
              </button>

              {currentTrack.src && (
                <DownloadButton
                  id="btn-focus-download"
                  url={currentTrack.src}
                  filename={
                    currentTrack.nameId
                      ? `Sri_Lalita_Name_${String(currentTrack.nameId).padStart(4, "0")}.mp3`
                      : `${currentTrack.id.replace(/[^a-z0-9]+/gi, "_")}.mp3`
                  }
                  ariaLabel="Download Audio"
                  variant="icon"
                  tone="dark"
                  kind="audio"
                />
              )}
            </div>

            {/* Decluttered 2-Pill Row: Speed & Sleep Timer with Compact Popover */}
            <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              {openMenu === "speed" && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    flexWrap: "wrap",
                    padding: "7px 10px",
                    borderRadius: 14,
                    background: "rgba(24, 10, 14, 0.94)",
                    border: "1px solid rgba(245, 211, 122, 0.36)",
                    boxShadow: "0 10px 26px rgba(0, 0, 0, 0.55)",
                  }}
                >
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setPlaybackRate(s);
                        setOpenMenu("none");
                      }}
                      className="font-mono-label"
                      style={{
                        borderRadius: 999,
                        border: "1px solid rgba(245, 211, 122, 0.36)",
                        background: playbackRate === s ? "rgba(245, 211, 122, 0.28)" : "transparent",
                        color: playbackRate === s ? "#FDE047" : "#DDD2C8",
                        fontSize: "0.73rem",
                        fontWeight: 700,
                        padding: "4px 10px",
                        cursor: "pointer",
                      }}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}

              {openMenu === "sleep" && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    flexWrap: "wrap",
                    padding: "7px 10px",
                    borderRadius: 14,
                    background: "rgba(24, 10, 14, 0.94)",
                    border: "1px solid rgba(245, 211, 122, 0.36)",
                    boxShadow: "0 10px 26px rgba(0, 0, 0, 0.55)",
                  }}
                >
                  {SLEEP_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSleepTimer(opt.id);
                        setOpenMenu("none");
                      }}
                      className="font-mono-label"
                      style={{
                        borderRadius: 999,
                        border: "1px solid rgba(245, 158, 11, 0.38)",
                        background: sleepTimer === opt.id ? "rgba(245, 158, 11, 0.28)" : "transparent",
                        color: sleepTimer === opt.id ? "#FDE047" : "#DDD2C8",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "4px 10px",
                        cursor: "pointer",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <button
                  type="button"
                  id="btn-focus-speed-pill"
                  onClick={() => setOpenMenu((m) => (m === "speed" ? "none" : "speed"))}
                  className="font-mono-label"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    borderRadius: 999,
                    border: "1px solid rgba(245, 211, 122, 0.40)",
                    background: openMenu === "speed" || playbackRate !== 1 ? "rgba(245, 211, 122, 0.22)" : "rgba(255,255,255,0.06)",
                    color: "#FAF4E8",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "6px 14px",
                    cursor: "pointer",
                  }}
                >
                  Speed: {playbackRate}x ▾
                </button>

                <button
                  type="button"
                  id="btn-focus-sleep-pill"
                  onClick={() => setOpenMenu((m) => (m === "sleep" ? "none" : "sleep"))}
                  className="font-mono-label"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    borderRadius: 999,
                    border: "1px solid rgba(245, 211, 122, 0.40)",
                    background: openMenu === "sleep" || sleepTimer !== "off" ? "rgba(245, 158, 11, 0.24)" : "rgba(255,255,255,0.06)",
                    color: sleepTimer !== "off" ? "#FDE047" : "#FAF4E8",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "6px 14px",
                    cursor: "pointer",
                  }}
                >
                  <Moon size={13} color="#F5D37A" />
                  Sleep: {sleepSummary} ▾
                </button>
              </div>
            </div>
          </>
          );
        })()}

        {/* High-Contrast Tanpura drone bar */}
        {(() => {
          const tPct = Math.min(100, Math.max(0, ((tanpuraVolume - 0.02) / 0.20) * 100));
          return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 14px",
            borderRadius: 16,
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(245, 211, 122, 0.30)",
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
              color: tanpuraOn ? "#F5D37A" : "#FAF4E8",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {tanpuraOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            🪕 Tanpura {tanpuraOn ? "ON" : "OFF"}
          </button>
          <div style={{ position: "relative", flex: 1, height: 28, display: "flex", alignItems: "center" }}>
            <div style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 999, background: "rgba(245, 211, 122, 0.28)" }} />
            <div style={{ position: "absolute", left: 0, width: `${tPct}%`, height: 4, borderRadius: 999, background: "linear-gradient(90deg, #FACC15, #F59E0B)" }} />
            <div style={{ position: "absolute", left: `calc(${tPct}% - 7px)`, width: 14, height: 14, borderRadius: "50%", background: "#FDE047", boxShadow: "0 0 8px rgba(250, 204, 21, 0.7)", pointerEvents: "none" }} />
            <input
              type="range"
              min={0.02}
              max={0.22}
              step={0.01}
              value={tanpuraVolume}
              onChange={(e) => setTanpuraVolume(Number(e.target.value))}
              aria-label="Tanpura drone volume"
              style={{ position: "absolute", inset: 0, width: "100%", height: 28, opacity: 0, cursor: "pointer", margin: 0 }}
            />
          </div>
          <span className="font-mono-label" style={{ fontSize: "0.74rem", color: "#FDE047", fontWeight: 700, minWidth: 36, textAlign: "right" }}>
            {Math.round((tanpuraVolume / 0.22) * 100)}%
          </span>
        </div>
          );
        })()}
      </div>
    </div>
  );
}
