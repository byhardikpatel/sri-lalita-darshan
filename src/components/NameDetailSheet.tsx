"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Headphones,
  ListMusic,
  ListPlus,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Sparkles,
  StickyNote,
  Video,
} from "lucide-react";
import { useAudioProgress, useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, getNameById, getShlokaById, useDataReady } from "@/lib/data";
import {
  formatSeconds,
  hasBundledAudioHi,
  isCdnConfigured,
  isVideoAvailableForName,
  resolveVideoUrl,
} from "@/lib/audio";
import type { SleepTimerOption } from "@/lib/types";
import { DownloadButton } from "./DownloadButton";

const SPEEDS = [0.75, 0.85, 1, 1.15, 1.25];
const SLEEP_OPTIONS: { id: SleepTimerOption; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "5", label: "5m" },
  { id: "15", label: "15m" },
  { id: "30", label: "30m" },
  { id: "chapter", label: "End of Chapter" },
];
const CENTURY_COUNT = 10;

function renderHighlightedShloka(text: string, target: string) {
  if (!target || !text.includes(target)) {
    return text;
  }
  const parts = text.split(target);
  return (
    <>
      {parts.map((part, idx) => (
        <span key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span className="shloka-highlight">{target}</span>
          )}
        </span>
      ))}
    </>
  );
}

export function NameDetailSheet() {
  const {
    selectedNameId,
    preferredMediaMode,
    closeNameDetail,
    openNameDetail,
    lang,
    bookmarks,
    toggleBookmark,
    completedIds,
    toggleCompleted,
    notes,
    setNote,
    currentTrack,
    isPlaying,
    playbackRate,
    setPlaybackRate,
    togglePlayPause,
    playNameMeaning,
    playFromHere,
    addToQueue,
    sleepTimer,
    sleepRemainingSec,
    setSleepTimer,
    seekTo,
    skipBy,
    pauseMainAudio,
  } = useSanctuary();
  const { currentTime, duration } = useAudioProgress();

  const dataVer = useDataReady("names");
  const [viewTab, setViewTab] = useState<"player" | "chapters">("player");
  const [showShloka, setShowShloka] = useState(true);
  const [showSleepPicker, setShowSleepPicker] = useState(false);
  const [showNoteBox, setShowNoteBox] = useState(false);
  const [mediaMode, setMediaMode] = useState<"audio" | "video">("audio");
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [centuryIdx, setCenturyIdx] = useState(0);
  const [swipeDir, setSwipeDir] = useState<"none" | "left" | "right">("none");
  const [playRippleKey, setPlayRippleKey] = useState(0);
  const [completeRippleKey, setCompleteRippleKey] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chaptersScrollRef = useRef<HTMLDivElement | null>(null);
  const activeChapterRef = useRef<HTMLDivElement | null>(null);
  const prevTabRef = useRef<"player" | "chapters">("player");
  const prevSelectedIdRef = useRef<number | null>(null);

  // Honor requested mediaMode (audio vs video) and always land on Player tab when opening sheet or requesting video
  useEffect(() => {
    setVideoDuration(0);
    const justOpened = prevSelectedIdRef.current === null && selectedNameId !== null;
    prevSelectedIdRef.current = selectedNameId;

    if (selectedNameId !== null) {
      const targetItem = getNameById(selectedNameId);
      const wantsVideo = Boolean(targetItem && isVideoAvailableForName(targetItem) && preferredMediaMode === "video");
      if (wantsVideo) {
        setMediaMode("video");
        setViewTab("player");
      } else {
        setMediaMode("audio");
        if (justOpened) {
          setViewTab("player");
        }
      }
      if (justOpened || wantsVideo) {
        setCenturyIdx(Math.floor((selectedNameId - 1) / 100));
      }
    }
  }, [selectedNameId, preferredMediaMode]);

  // Inside Audible Chapters list, center the active row instantaneously ONLY when entering the Chapters tab
  useEffect(() => {
    if (viewTab === "chapters" && prevTabRef.current !== "chapters") {
      if (selectedNameId !== null) {
        setCenturyIdx(Math.floor((selectedNameId - 1) / 100));
      }
      window.requestAnimationFrame(() => {
        activeChapterRef.current?.scrollIntoView({
          block: "center",
          behavior: "instant" as ScrollBehavior,
        });
      });
    }
    prevTabRef.current = viewTab;
  }, [viewTab, selectedNameId]);

  const chapterItems = useMemo(() => {
    const start = centuryIdx * 100;
    return NAMES_DATA.slice(start, start + 100);
  }, [centuryIdx, dataVer]);

  if (selectedNameId === null) return null;

  const item = getNameById(selectedNameId);
  if (!item) return null;

  const shloka = getShlokaById(item.shlokaId);
  const isBookmarked = bookmarks.includes(item.id);
  const isCompleted = completedIds.includes(item.id);
  const existingNote = notes[String(item.id)] ?? "";
  const videoAvailable = isVideoAvailableForName(item);
  const realAudioAvailable = hasBundledAudioHi(item.id) || isCdnConfigured();
  const videoSrc = videoAvailable ? resolveVideoUrl(item.id, item.hasVideo) : "";

  const isThisNameActive = currentTrack?.nameId === item.id;
  const isThisPlaying = isThisNameActive && isPlaying;
  const isStreamPlaying = isThisPlaying && Boolean(currentTrack?.continuous);
  const shownTime = isThisNameActive ? currentTime : 0;
  const shownDuration = isThisNameActive ? Math.max(1, duration) : 0;
  const remaining = Math.max(0, shownDuration - shownTime);

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackRate);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setPlaybackRate(next);
  };

  const handleModeSwitch = (mode: "audio" | "video") => {
    if (mode === "audio") {
      videoRef.current?.pause();
    } else {
      pauseMainAudio();
    }
    setMediaMode(mode);
  };

  const sleepLabel =
    sleepTimer === "off"
      ? "Sleep Timer"
      : sleepTimer === "chapter"
      ? "End Ch."
      : sleepRemainingSec !== null
      ? formatSeconds(sleepRemainingSec)
      : `${sleepTimer}m`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Audible player for Name ${item.id}`}
      className="name-sheet-shell"
    >
      <div className="name-sheet-body">
      {/* Audible Top Chrome */}
      <div
        style={{
          background: "var(--glass)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--hair)",
          padding: "12px 16px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            maxWidth: 680,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <button
            type="button"
            id="btn-detail-close"
            className="icon-btn"
            onClick={() => {
              videoRef.current?.pause();
              closeNameDetail();
            }}
            aria-label="Close player"
          >
            <ChevronDown size={20} />
          </button>

          <div style={{ textAlign: "center", flex: 1, minWidth: 0 }}>
            <div
              className="font-mono-label"
              style={{ fontSize: "0.64rem", letterSpacing: "0.1em", color: "var(--mute)", textTransform: "uppercase" }}
            >
              {lang === "hi" ? "श्रीललिता सहस्रनाम" : "SRI LALITA SAHASRANAMA"}
            </div>
            <div
              className="font-mono-label"
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "var(--crimson-deep)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Chapter {item.id}/1000 · Shloka {item.shlokaId}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              id="btn-detail-bookmark"
              className="icon-btn"
              onClick={() => toggleBookmark(item.id)}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark"}
              style={{
                color: isBookmarked ? "var(--gold)" : undefined,
                borderColor: isBookmarked ? "var(--gold)" : undefined,
              }}
            >
              <Bookmark size={16} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              id="btn-detail-complete"
              className="icon-btn"
              onClick={() => {
                if (!isCompleted) setCompleteRippleKey((k) => k + 1);
                toggleCompleted(item.id);
              }}
              aria-label={isCompleted ? "Mark unpracticed" : "Mark practiced"}
              style={{
                position: "relative",
                overflow: "visible",
                color: isCompleted ? "var(--crimson-deep)" : undefined,
                background: isCompleted ? "var(--crimson-soft)" : undefined,
                borderColor: isCompleted ? "var(--crimson)" : undefined,
              }}
            >
              {completeRippleKey > 0 && (
                <span key={completeRippleKey} aria-hidden="true" className="lotus-ripple-burst" />
              )}
              <Check size={16} />
            </button>
          </div>
        </div>

        {/* Audible 2-Tab Bar: Player & Meaning | Chapters (1–1000) */}
        <div style={{ maxWidth: 680, margin: "12px auto 0" }}>
          <div className="segmented" role="tablist" aria-label="Player view">
            <button
              type="button"
              id="btn-audible-tab-player"
              role="tab"
              aria-selected={viewTab === "player"}
              className={viewTab === "player" ? "active" : ""}
              onClick={() => setViewTab("player")}
              style={{ whiteSpace: "nowrap", fontSize: "0.82rem" }}
            >
              Player &amp; Meaning
            </button>
            <button
              type="button"
              id="btn-audible-tab-chapters"
              role="tab"
              aria-selected={viewTab === "chapters"}
              className={viewTab === "chapters" ? "active" : ""}
              onClick={() => setViewTab("chapters")}
              style={{ whiteSpace: "nowrap", fontSize: "0.82rem" }}
            >
              Chapters (1–1000)
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ZERO-SCROLL SACRED PHOTO + FRONT-AND-CENTER MEANING/SHLOKA + SERPENTINE PLAYER */}
      {viewTab === "player" && (() => {
        const safeDur = Math.max(1, shownDuration);
        const progressPct = isThisNameActive ? Math.min(100, Math.max(0, (shownTime / safeDur) * 100)) : 0;
        const prevId = item.id > 1 ? item.id - 1 : NAMES_DATA.length;
        const nextId = item.id < NAMES_DATA.length ? item.id + 1 : 1;

        const goToSiblingName = (targetId: number, dir: "none" | "left" | "right" = "none") => {
          videoRef.current?.pause();
          setSwipeDir(dir);
          const wasPlaying = isThisPlaying;
          openNameDetail(targetId, mediaMode);
          if (wasPlaying && mediaMode === "audio") {
            playNameMeaning(targetId);
          }
        };

        const handleTouchStart = (e: React.TouchEvent) => {
          if (e.touches.length !== 1) return;
          touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        };

        const handleTouchEnd = (e: React.TouchEvent) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) >= 56 && Math.abs(dy) < 42) {
            if (dx < 0) goToSiblingName(nextId, "left");
            else goToSiblingName(prevId, "right");
          }
        };

        return (
        <div
          className="audible-scroll"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px 16px 104px",
          }}
        >
          <div
            key={`sheet-content-${item.id}`}
            className={
              swipeDir === "left"
                ? "sheet-swipe-enter-left"
                : swipeDir === "right"
                ? "sheet-swipe-enter-right"
                : "fade-swap-200"
            }
            style={{ maxWidth: 620, margin: "0 auto" }}
          >
            {/* 1. SHARP, VIVID SACRED PHOTO BANNER (Zero Blur) OR VIDEO PLAYER */}
            {videoAvailable && mediaMode === "video" && videoSrc ? (
              <div style={{ marginBottom: 12 }}>
                <div
                  style={{
                    borderRadius: 18,
                    overflow: "hidden",
                    border: "1px solid rgba(212, 175, 55, 0.45)",
                    background: "#0F0C0C",
                    boxShadow: "var(--shadow-float)",
                  }}
                >
                  <video
                    ref={videoRef}
                    key={videoSrc}
                    src={videoSrc}
                    poster="/images/hero-sanctuary.jpg"
                    controls
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) {
                        setVideoDuration(d);
                      }
                    }}
                    onPlay={pauseMainAudio}
                    style={{ width: "100%", display: "block", maxHeight: 320, background: "#0F0C0C" }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginTop: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <span className="font-sacred verse-ink" style={{ fontSize: "1.22rem", fontWeight: 700, marginRight: 8 }}>
                      {item.sanskrit}
                    </span>
                    <span style={{ fontSize: "0.78rem", color: "var(--mute)", fontWeight: 600 }}>
                      {item.iast}
                      {videoDuration > 0 ? ` · ${formatSeconds(videoDuration)}` : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    id="btn-mode-audio-only"
                    className="btn-secondary"
                    onClick={() => handleModeSwitch("audio")}
                    style={{ padding: "5px 12px", fontSize: "0.75rem", borderRadius: 999, borderColor: "rgba(212,175,55,0.5)" }}
                  >
                    <Headphones size={13} />
                    Only Audio
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={`art-${item.id}`}
                className={`fade-swap-200 ${isThisPlaying ? "audio-playing-halo" : ""}`}
                style={{
                  position: "relative",
                  borderRadius: 18,
                  overflow: "hidden",
                  border: isThisPlaying
                    ? "1.5px solid #D4AF37"
                    : "1px solid rgba(212, 175, 55, 0.42)",
                  boxShadow: "var(--shadow-float)",
                  marginBottom: 12,
                  height: 150,
                  background: "#18090D",
                  transition: "border-color 0.25s ease",
                }}
              >
                {/* 100% Crystal Sharp, Vivid Sacred Artwork (Zero Blur, Full Opacity) */}
                <img
                  src="/images/maa-lalita-darshan.webp"
                  alt="Maa Lalita Tripurasundari"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 20%",
                    opacity: 1,
                    filter: "none",
                    display: "block",
                  }}
                />

                {/* Top-Right Compact Audio | Watch Video Toggle Pill */}
                {videoAvailable && (
                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      zIndex: 3,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 2,
                      padding: 3,
                      borderRadius: 999,
                      background: "rgba(24, 9, 13, 0.72)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(245, 211, 122, 0.42)",
                    }}
                  >
                    <button
                      type="button"
                      id="btn-mode-audio-only"
                      aria-pressed={mediaMode === "audio"}
                      onClick={() => handleModeSwitch("audio")}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "4px 9px",
                        borderRadius: 999,
                        border: "none",
                        background: "linear-gradient(135deg, #F6D365, #D97706)",
                        color: "#1B0C08",
                        fontSize: "0.7rem",
                        fontWeight: 800,
                        cursor: "pointer",
                      }}
                    >
                      <Headphones size={12} />
                      Audio
                    </button>
                    <button
                      type="button"
                      id="btn-mode-with-video"
                      aria-pressed={mediaMode === "video"}
                      onClick={() => handleModeSwitch("video")}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "4px 9px",
                        borderRadius: 999,
                        border: "none",
                        background: "transparent",
                        color: "#FFF8E7",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <Video size={12} />
                      Watch Video
                    </button>
                  </div>
                )}

                {/* Gentle Bottom-Only Gradient Scrim (Leaves Maa's Face 100% Clear & Untouched) */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: "48%",
                    background:
                      "linear-gradient(to top, rgba(24, 9, 13, 0.90) 0%, rgba(24, 9, 13, 0.38) 56%, transparent 100%)",
                    pointerEvents: "none",
                  }}
                />

                {/* Soft-Glowing Sacred Name Anchored at Bottom Edge */}
                <div
                  style={{
                    position: "absolute",
                    left: 14,
                    right: 14,
                    bottom: 9,
                    zIndex: 2,
                    textAlign: "center",
                  }}
                >
                  <h1
                    className="font-sacred"
                    style={{
                      fontSize: "clamp(1.42rem, 4.8vw, 1.95rem)",
                      fontWeight: 700,
                      margin: 0,
                      lineHeight: 1.4,
                      color: "#FFF8E7",
                      textShadow:
                        "0 0 12px rgba(253, 224, 71, 0.55), 0 2px 6px rgba(0, 0, 0, 0.78)",
                      wordBreak: "break-word",
                    }}
                  >
                    {item.sanskrit}
                  </h1>
                  <div
                    style={{
                      fontSize: "0.76rem",
                      color: "#FDE68A",
                      fontWeight: 600,
                      lineHeight: 1.3,
                      textShadow: "0 1px 4px rgba(0, 0, 0, 0.85)",
                    }}
                  >
                    {item.iast} · {lang === "hi" ? `नाम ${item.id}` : `Name #${item.id}`}
                  </div>
                </div>
              </div>
            )}

            {/* 2. MEANING (अर्थ) & SHLOKA (श्लोक) FRONT-AND-CENTER — ZERO SCROLL NEEDED */}
            <div key={`meaning-${item.id}`} className="name-meaning-hero-card fade-swap-200" style={{ marginBottom: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  marginBottom: 5,
                }}
              >
                <span
                  className="font-mono-label"
                  style={{
                    fontSize: "0.66rem",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    color: "#9A3412",
                    background: "#FEF3C7",
                    padding: "2px 8px",
                    borderRadius: 999,
                  }}
                >
                  {lang === "hi" ? "अर्थ · MEANING" : "MEANING"}
                </span>
                {shloka && (
                  <button
                    type="button"
                    id="btn-toggle-full-shloka"
                    onClick={() => setShowShloka((s) => !s)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      background: "none",
                      border: "none",
                      padding: "2px 4px",
                      color: "var(--crimson-deep)",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {lang === "hi" ? `श्लोक ${shloka.id}` : `Shloka ${shloka.id}`}
                    {showShloka ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                )}
              </div>

              <p
                className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`}
                style={{
                  margin: 0,
                  fontSize: "calc(0.98rem * var(--font-scale))",
                  lineHeight: 1.72,
                  color: "var(--ink)",
                  fontWeight: 500,
                }}
              >
                {lang === "hi" ? item.hindiMeaning : item.englishMeaning}
              </p>

              {/* Inline Shloka directly visible (compact, crisp highlight on current name) */}
              {shloka && (
                <div
                  style={{
                    marginTop: 9,
                    paddingTop: 9,
                    borderTop: "1px dashed rgba(212, 175, 55, 0.35)",
                  }}
                >
                  <p
                    className="font-shloka-serif verse-ink"
                    style={{
                      whiteSpace: "pre-line",
                      fontSize: "calc(1.02rem * var(--font-scale))",
                      lineHeight: 1.85,
                      margin: 0,
                      textAlign: "center",
                    }}
                  >
                    {renderHighlightedShloka(shloka.sanskrit, item.sanskrit)}
                  </p>
                  {showShloka && (
                    <p
                      style={{
                        whiteSpace: "pre-line",
                        fontSize: "0.76rem",
                        lineHeight: 1.55,
                        color: "var(--mute)",
                        margin: "6px 0 0",
                        textAlign: "center",
                        fontStyle: "italic",
                      }}
                    >
                      {shloka.iast}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 3. COMPACT SERPENTINE / COBRA-WAVE SEEK BAR + CENTERED 5-BUTTON TRANSPORT ROW */}
            {!(videoAvailable && mediaMode === "video") && (
              <>
                <div style={{ marginBottom: 8 }}>
                  <div style={{ position: "relative", height: 34, display: "flex", alignItems: "center" }}>
                    {/* Visible warm-gold unplayed rail */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        height: 4,
                        borderRadius: 999,
                        background: "rgba(212, 175, 55, 0.32)",
                      }}
                    />
                    {/* Played luminous SVG Serpentine / Cobra-Wave */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: 0,
                        width: `${progressPct}%`,
                        height: 20,
                        overflow: "hidden",
                        pointerEvents: "none",
                      }}
                    >
                      <svg
                        width="580"
                        height="20"
                        viewBox="0 0 580 20"
                        preserveAspectRatio="none"
                        style={{
                          display: "block",
                          filter: "drop-shadow(0 0 5px rgba(245, 158, 11, 0.6))",
                        }}
                      >
                        <defs>
                          <linearGradient id="detailSerpentineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#FDE047" />
                            <stop offset="55%" stopColor="#F59E0B" />
                            <stop offset="100%" stopColor="#E11D48" />
                          </linearGradient>
                        </defs>
                        <path
                          className={`serpentine-wave-path ${isThisPlaying ? "" : "is-paused"}`}
                          d="M 0 10 Q 8 4, 16 10 T 32 10 T 48 10 T 64 10 T 80 10 T 96 10 T 112 10 T 128 10 T 144 10 T 160 10 T 176 10 T 192 10 T 208 10 T 224 10 T 240 10 T 256 10 T 272 10 T 288 10 T 304 10 T 320 10 T 336 10 T 352 10 T 368 10 T 384 10 T 400 10 T 416 10 T 432 10 T 448 10 T 464 10 T 480 10 T 496 10 T 512 10 T 528 10 T 544 10 T 560 10 T 576 10 T 592 10 T 608 10"
                          fill="none"
                          stroke="url(#detailSerpentineGrad)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    {/* Glowing golden-crimson orb thumb */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: `calc(${progressPct}% - 7.5px)`,
                        width: 15,
                        height: 15,
                        borderRadius: "50%",
                        background: "radial-gradient(circle at 35% 35%, #FEF08A 0%, #F59E0B 55%, #BE123C 100%)",
                        border: "2px solid #FFF8E7",
                        boxShadow: "0 0 10px rgba(245, 158, 11, 0.8), 0 0 4px rgba(225, 29, 72, 0.7)",
                        pointerEvents: "none",
                      }}
                    />
                    <input
                      type="range"
                      id="slider-audible-progress"
                      min={0}
                      max={safeDur}
                      step={0.5}
                      value={Math.min(shownTime, safeDur)}
                      onChange={(e) => {
                        if (isThisNameActive) seekTo(Number(e.target.value));
                      }}
                      aria-label="Seek audio position"
                      style={{
                        position: "relative",
                        width: "100%",
                        height: 34,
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
                      fontSize: "0.7rem",
                      color: "var(--mute)",
                      marginTop: -2,
                    }}
                  >
                    <span>{formatSeconds(shownTime)}</span>
                    <span>{isThisNameActive ? `-${formatSeconds(remaining)}` : "Tap Play to listen"}</span>
                  </div>
                </div>

                {/* Centered 5-Button Transport Row: Prev · -10s · Glowing Play/Pause · +10s · Next */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 16,
                    marginBottom: 12,
                  }}
                >
                  <button
                    type="button"
                    id="btn-detail-prev-name"
                    className="icon-btn"
                    style={{ width: 40, height: 40 }}
                    onClick={() => goToSiblingName(prevId, "right")}
                    aria-label="Previous name"
                    title={`Previous (#${prevId})`}
                  >
                    <SkipBack size={18} />
                  </button>

                  <button
                    type="button"
                    id="btn-audible-rew10"
                    className="icon-btn"
                    style={{ width: 40, height: 40 }}
                    disabled={!isThisNameActive}
                    onClick={() => skipBy(-10)}
                    aria-label="Rewind 10 seconds"
                    title="Rewind 10s"
                  >
                    <RotateCcw size={17} />
                  </button>

                  <button
                    type="button"
                    id="btn-play-meaning"
                    className={`${isThisPlaying ? "btn-pause-saffron audio-playing-halo" : "btn-primary"}`}
                    onClick={() => {
                      videoRef.current?.pause();
                      setMediaMode("audio");
                      setPlayRippleKey((k) => k + 1);
                      if (isThisPlaying) {
                        togglePlayPause();
                      } else {
                        playNameMeaning(item.id);
                      }
                    }}
                    aria-label={isThisPlaying ? "Pause" : "Play"}
                    style={{
                      position: "relative",
                      overflow: "visible",
                      width: 60,
                      height: 60,
                      borderRadius: "50%",
                      padding: 0,
                      border: "2px solid rgba(253, 224, 71, 0.72)",
                      background: isThisPlaying
                        ? undefined
                        : "linear-gradient(135deg, #B91C1C 0%, #9F1239 58%, #D97706 100%)",
                      boxShadow: isThisPlaying
                        ? "0 8px 24px rgba(217, 107, 39, 0.36)"
                        : "0 10px 26px rgba(159, 18, 57, 0.34), 0 0 12px rgba(245, 158, 11, 0.28)",
                    }}
                  >
                    {playRippleKey > 0 && (
                      <span key={playRippleKey} aria-hidden="true" className="lotus-ripple-burst" />
                    )}
                    {isThisPlaying ? <Pause size={24} /> : <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />}
                  </button>

                  <button
                    type="button"
                    id="btn-audible-fwd10"
                    className="icon-btn"
                    style={{ width: 40, height: 40 }}
                    disabled={!isThisNameActive}
                    onClick={() => skipBy(10)}
                    aria-label="Forward 10 seconds"
                    title="Forward 10s"
                  >
                    <RotateCw size={17} />
                  </button>

                  <button
                    type="button"
                    id="btn-detail-next-name"
                    className="icon-btn"
                    style={{ width: 40, height: 40 }}
                    onClick={() => goToSiblingName(nextId, "left")}
                    aria-label="Next name"
                    title={`Next (#${nextId})`}
                  >
                    <SkipForward size={18} />
                  </button>
                </div>
              </>
            )}

            {/* 4A. SLIM CENTERED SINGLE-ROW DOWNLOAD PILLS */}
            {(realAudioAvailable || (videoAvailable && videoSrc)) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  marginBottom: 10,
                  flexWrap: "wrap",
                }}
              >
                {realAudioAvailable && (
                  <DownloadButton
                    id="btn-detail-download-audio"
                    url={item.audio.hi}
                    filename={`Sri_Lalita_Name_${String(item.id).padStart(4, "0")}.mp3`}
                    label="Download Audio"
                    ariaLabel="Download Audio"
                    variant="pill"
                    kind="audio"
                  />
                )}
                {videoAvailable && videoSrc && (
                  <DownloadButton
                    id="btn-detail-download-video"
                    url={videoSrc}
                    filename={`Sri_Lalita_Name_${String(item.id).padStart(4, "0")}_Video.mp4`}
                    label="Download Video"
                    ariaLabel={`Download Video for Name ${item.id}`}
                    variant="pill"
                  />
                )}
              </div>
            )}

            {/* 4B. SYMMETRICAL SINGLE-ROW 5-ITEM UTILITY BAR */}
            {!(videoAvailable && mediaMode === "video") && (
              <>
                <div
                  className="name-utility-strip"
                  style={{ marginBottom: showSleepPicker || showNoteBox ? 10 : 14 }}
                >
                  <button
                    type="button"
                    id="btn-audible-speed"
                    onClick={cycleSpeed}
                    className="name-utility-btn font-mono-label"
                  >
                    <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--crimson-deep)" }}>
                      {playbackRate}x
                    </span>
                    <span>Speed</span>
                  </button>

                  <button
                    type="button"
                    id="btn-play-from-here"
                    onClick={() => {
                      videoRef.current?.pause();
                      setMediaMode("audio");
                      if (isStreamPlaying) {
                        togglePlayPause();
                      } else {
                        playFromHere(item.id);
                      }
                    }}
                    className={`name-utility-btn ${isStreamPlaying ? "is-active-util" : ""}`}
                  >
                    {isStreamPlaying ? <Pause size={14} /> : <ListMusic size={14} />}
                    <span>{isStreamPlaying ? "Flow On" : "Continuous"}</span>
                  </button>

                  <button
                    type="button"
                    id="btn-audible-sleep"
                    onClick={() => setShowSleepPicker((s) => !s)}
                    className={`name-utility-btn ${sleepTimer !== "off" ? "is-active-util" : ""}`}
                  >
                    <Moon size={14} />
                    <span>{sleepTimer === "off" ? "Timer" : sleepLabel}</span>
                  </button>

                  <button
                    type="button"
                    id="btn-audible-queue-add"
                    onClick={() => addToQueue(item.id)}
                    className="name-utility-btn"
                  >
                    <ListPlus size={14} />
                    <span>Up Next</span>
                  </button>

                  <button
                    type="button"
                    id="btn-audible-note-toggle"
                    onClick={() => setShowNoteBox((s) => !s)}
                    className={`name-utility-btn ${existingNote || showNoteBox ? "is-active-util" : ""}`}
                  >
                    <StickyNote size={14} />
                    <span>{existingNote ? "Notes ✓" : "Notes"}</span>
                  </button>
                </div>

                {/* Sleep Timer Picker Strip */}
                {showSleepPicker && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      flexWrap: "wrap",
                      padding: "10px 12px",
                      borderRadius: 14,
                      background: "var(--surface-tint)",
                      border: "1px solid var(--hair-strong)",
                      marginBottom: 14,
                    }}
                  >
                    <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--mute)", marginRight: 4 }}>
                      SLEEP TIMER:
                    </span>
                    {SLEEP_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`chip ${sleepTimer === opt.id ? "active" : ""}`}
                        style={{ padding: "5px 11px", fontSize: "0.74rem" }}
                        onClick={() => {
                          setSleepTimer(opt.id);
                          setShowSleepPicker(false);
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Personal Chapter Note (Audible Clip/Note) */}
            {showNoteBox && (
              <div
                className="card-flat"
                style={{ marginBottom: 14, padding: "12px 14px" }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700 }}>
                    PERSONAL CHAPTER NOTE · #{item.id}
                  </span>
                  <span style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
                    Auto-saved privately
                  </span>
                </div>
                <textarea
                  id="textarea-chapter-note"
                  rows={3}
                  value={existingNote}
                  onChange={(e) => setNote(item.id, e.target.value)}
                  placeholder={
                    lang === "hi"
                      ? "इस नाम पर अपना व्यक्तिगत भाव, प्रार्थना या अनुभव लिखें..."
                      : "Write a personal reflection, prayer, or contemplation note for this name..."
                  }
                  style={{
                    width: "100%",
                    borderRadius: 12,
                    border: "1px solid var(--hair-strong)",
                    background: "var(--surface-solid)",
                    color: "var(--ink)",
                    padding: "10px 12px",
                    fontSize: "0.9rem",
                    lineHeight: 1.6,
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>
            )}

            {/* Contemplation Tip ("पाठ के समय ध्यान" — from verified Bhaskararaya chunks) */}
            {item.dhyanaTipHi && (
              <div
                style={{
                  borderLeft: "3px solid var(--crimson)",
                  background: "var(--surface-tint)",
                  borderRadius: "0 14px 14px 0",
                  padding: "11px 14px",
                  marginBottom: 12,
                }}
              >
                <div
                  className="font-mono-label"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: "0.66rem",
                    color: "var(--crimson-deep)",
                    fontWeight: 700,
                    marginBottom: 3,
                  }}
                >
                  <Sparkles size={12} />
                  {lang === "hi" ? "पाठ के समय ध्यान" : "CONTEMPLATION CUE (HINDI)"}
                </div>
                <p
                  className="font-dev"
                  style={{
                    margin: 0,
                    fontSize: "calc(0.92rem * var(--font-scale))",
                    lineHeight: 1.7,
                    color: "var(--ink-2)",
                  }}
                >
                  {item.dhyanaTipHi}
                </p>
              </div>
            )}
          </div>
        </div>
        );
      })()}

      {/* TAB 2: AMAZON AUDIBLE-STYLE SCROLLABLE CHAPTERS LIST (100-name quick jump, zero jump-to-top!) */}
      {viewTab === "chapters" && (
        <div
          ref={chaptersScrollRef}
          className="audible-scroll"
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px 16px 120px",
          }}
        >
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div style={{ fontSize: "0.82rem", color: "var(--mute)", marginBottom: 10, padding: "0 4px" }}>
              {lang === "hi"
                ? "100–100 के टैब चुनें या आराम से स्क्रॉल करके किसी भी नाम पर टैप करें।"
                : "Jump to any 100-name range or scroll smoothly and tap a chapter."}
            </div>

            {/* 100-100 Quick Jump Century Tabs */}
            <div className="chapter-century-strip" role="tablist" aria-label="Jump to name range">
              {Array.from({ length: CENTURY_COUNT }, (_, idx) => {
                const startNum = idx * 100 + 1;
                const endNum = Math.min(NAMES_DATA.length, (idx + 1) * 100);
                const active = centuryIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    id={`btn-century-${idx}`}
                    role="tab"
                    aria-selected={active}
                    className={`chapter-century-pill ${active ? "active" : ""}`}
                    onClick={() => {
                      setCenturyIdx(idx);
                      if (chaptersScrollRef.current) {
                        chaptersScrollRef.current.scrollTop = 0;
                      }
                    }}
                  >
                    {startNum}–{endNum}
                  </button>
                );
              })}
            </div>

            <div className="editorial-list">
              {chapterItems.map((n) => {
                const isSelected = n.id === item.id;
                const isPlayingRow = currentTrack?.nameId === n.id && isPlaying;
                const hasVid = isVideoAvailableForName(n);
                const hasAud = isCdnConfigured() || hasBundledAudioHi(n.id);
                return (
                  <div
                    key={n.id}
                    ref={isSelected ? activeChapterRef : undefined}
                    role="button"
                    tabIndex={0}
                    id={`chapter-row-${n.id}`}
                    className={`editorial-row ${isSelected ? "is-active" : ""}`}
                    style={{ alignItems: "center", padding: "14px 12px" }}
                    onClick={() => {
                      videoRef.current?.pause();
                      openNameDetail(n.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        videoRef.current?.pause();
                        openNameDetail(n.id);
                      }
                    }}
                  >
                    <div
                      className="name-index"
                      style={{
                        minWidth: 38,
                        height: 38,
                        background: isSelected ? "var(--gold)" : undefined,
                        color: isSelected ? "#16120E" : undefined,
                      }}
                    >
                      {n.id}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="font-sacred verse-ink" style={{ fontSize: "1.14rem", lineHeight: 1.35 }}>
                        {n.sanskrit}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--mute)" }}>
                        {n.iast} · Shloka {n.shlokaId}
                        {hasVid ? " · Video" : hasAud ? " · Audio" : ""}
                      </div>
                    </div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      {hasAud && (
                        <DownloadButton
                          url={n.audio.hi}
                          filename={`Sri_Lalita_Name_${String(n.id).padStart(4, "0")}.mp3`}
                          ariaLabel="Download Audio"
                          variant="icon"
                          kind="audio"
                        />
                      )}
                      <span
                        className={`icon-btn ${isPlayingRow ? "is-playing-saffron" : ""}`}
                        style={{ width: 34, height: 34, flexShrink: 0 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          videoRef.current?.pause();
                          openNameDetail(n.id);
                          if (isPlayingRow) {
                            togglePlayPause();
                          } else {
                            playNameMeaning(n.id);
                          }
                        }}
                      >
                        {isPlayingRow ? <Pause size={14} /> : <Play size={13} fill="currentColor" style={{ marginLeft: 1 }} />}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom 100-Range Switcher (Previous 100 / Next 100 + Range Chips) */}
            <div
              className="pb-24"
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: "1px solid var(--hair)",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <button
                  type="button"
                  id="btn-century-prev-bottom"
                  className="btn-secondary"
                  disabled={centuryIdx === 0}
                  style={{
                    padding: "8px 14px",
                    fontSize: "0.78rem",
                    opacity: centuryIdx === 0 ? 0.45 : 1,
                    cursor: centuryIdx === 0 ? "not-allowed" : "pointer",
                  }}
                  onClick={() => {
                    if (centuryIdx > 0) {
                      setCenturyIdx(centuryIdx - 1);
                      chaptersScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                >
                  ← Previous 100
                </button>

                <button
                  type="button"
                  id="btn-century-next-bottom"
                  className="btn-primary"
                  disabled={centuryIdx >= CENTURY_COUNT - 1}
                  style={{
                    padding: "8px 16px",
                    fontSize: "0.78rem",
                    opacity: centuryIdx >= CENTURY_COUNT - 1 ? 0.45 : 1,
                    cursor: centuryIdx >= CENTURY_COUNT - 1 ? "not-allowed" : "pointer",
                  }}
                  onClick={() => {
                    if (centuryIdx < CENTURY_COUNT - 1) {
                      setCenturyIdx(centuryIdx + 1);
                      chaptersScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                >
                  Next 100 →
                </button>
              </div>

              <div className="chapter-century-strip" role="tablist" aria-label="Jump to name range (bottom)">
                {Array.from({ length: CENTURY_COUNT }, (_, idx) => {
                  const startNum = idx * 100 + 1;
                  const endNum = Math.min(NAMES_DATA.length, (idx + 1) * 100);
                  const active = centuryIdx === idx;
                  return (
                    <button
                      key={`bottom-${idx}`}
                      type="button"
                      id={`btn-century-bottom-${idx}`}
                      role="tab"
                      aria-selected={active}
                      className={`chapter-century-pill ${active ? "active" : ""}`}
                      onClick={() => {
                        setCenturyIdx(idx);
                        chaptersScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {startNum}–{endNum}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Audible-style bar showing selected chapter */}
          <div
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              bottom: 14,
              zIndex: 70,
              padding: "0 16px",
              pointerEvents: "none",
            }}
          >
            <button
              type="button"
              id="btn-chapters-open-player"
              onClick={() => setViewTab("player")}
              style={{
                pointerEvents: "auto",
                maxWidth: 644,
                width: "100%",
                margin: "0 auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "13px 18px",
                borderRadius: 18,
                border: "1px solid var(--gold)",
                background: "var(--surface-solid)",
                color: "var(--ink)",
                boxShadow: "var(--shadow-float)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", fontWeight: 700 }}>
                  SELECTED · CHAPTER #{item.id}
                </div>
                <div
                  className="font-sacred"
                  style={{
                    fontSize: "1.06rem",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.sanskrit}
                </div>
              </div>
              <span
                className="font-mono-label"
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "var(--crimson-deep)",
                  whiteSpace: "nowrap",
                }}
              >
                Open Player →
              </span>
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
