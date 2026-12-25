"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Headphones,
  ListMusic,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Video,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, getNameById, getShlokaById } from "@/lib/data";
import {
  formatSeconds,
  hasBundledAudioHi,
  isCdnConfigured,
  isVideoAvailableForName,
  resolveVideoUrl,
} from "@/lib/audio";

const SPEEDS = [0.75, 0.85, 1, 1.15, 1.25];
const CENTURY_COUNT = Math.ceil(NAMES_DATA.length / 100);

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
    closeNameDetail,
    openNameDetail,
    lang,
    bookmarks,
    toggleBookmark,
    completedIds,
    toggleCompleted,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    setPlaybackRate,
    togglePlayPause,
    playNameMeaning,
    playFromHere,
    seekTo,
    skipBy,
    pauseMainAudio,
  } = useSanctuary();

  const [viewTab, setViewTab] = useState<"player" | "chapters">("player");
  const [showShloka, setShowShloka] = useState(true);
  const [mediaMode, setMediaMode] = useState<"audio" | "video">("audio");
  const [centuryIdx, setCenturyIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chaptersScrollRef = useRef<HTMLDivElement | null>(null);
  const activeChapterRef = useRef<HTMLButtonElement | null>(null);
  const prevTabRef = useRef<"player" | "chapters">("player");

  // When switching to a name without video, gently fall back to audio cover — NEVER jump scroll to top!
  useEffect(() => {
    if (selectedNameId !== null) {
      const targetItem = getNameById(selectedNameId);
      if (targetItem && !isVideoAvailableForName(targetItem)) {
        setMediaMode("audio");
      }
      // Keep user's current century visible if they're already browsing Chapters
      if (viewTab === "player") {
        setCenturyIdx(Math.floor((selectedNameId - 1) / 100));
      }
    }
  }, [selectedNameId, viewTab]);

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
  }, [centuryIdx]);

  if (selectedNameId === null) return null;

  const item = getNameById(selectedNameId);
  if (!item) return null;

  const shloka = getShlokaById(item.shlokaId);
  const isBookmarked = bookmarks.includes(item.id);
  const isCompleted = completedIds.includes(item.id);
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Audible player for Name ${item.id}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 65,
        background: "var(--canvas)",
        display: "flex",
        flexDirection: "column",
        animation: "fadeIn 0.2s ease",
      }}
    >
      {/* Audible Top Chrome */}
      <div
        style={{
          background: "var(--glass)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--hair)",
          padding: "12px 18px",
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
            gap: 10,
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
              style={{ fontSize: "0.66rem", letterSpacing: "0.1em", color: "var(--mute)", textTransform: "uppercase" }}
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
              onClick={() => toggleCompleted(item.id)}
              aria-label={isCompleted ? "Mark unpracticed" : "Mark practiced"}
              style={{
                color: isCompleted ? "var(--crimson-deep)" : undefined,
                background: isCompleted ? "var(--crimson-soft)" : undefined,
                borderColor: isCompleted ? "var(--crimson)" : undefined,
              }}
            >
              <Check size={16} />
            </button>
          </div>
        </div>

        {/* Audible 2-Tab Bar: Player & Text | Chapters (1–1000) */}
        <div style={{ maxWidth: 680, margin: "12px auto 0" }}>
          <div className="segmented" role="tablist" aria-label="Player view">
            <button
              type="button"
              id="btn-audible-tab-player"
              role="tab"
              aria-selected={viewTab === "player"}
              className={viewTab === "player" ? "active" : ""}
              onClick={() => setViewTab("player")}
              style={{ whiteSpace: "nowrap" }}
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
              style={{ whiteSpace: "nowrap" }}
            >
              Chapters (1–1000)
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: AMAZON AUDIBLE-STYLE PLAYER + MEANING + SHLOKA */}
      {viewTab === "player" && (
        <div
          className="audible-scroll"
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "22px 20px 120px",
          }}
        >
          <div style={{ maxWidth: 620, margin: "0 auto" }}>
            {/* Audible-style Artwork Card (default: Only Audio with picture) OR Video Player (when Watch Video is tapped) */}
            {videoAvailable && mediaMode === "video" && videoSrc ? (
              <div
                style={{
                  borderRadius: 22,
                  overflow: "hidden",
                  border: "1px solid var(--hair-strong)",
                  background: "#0F0C0C",
                  boxShadow: "var(--shadow-float)",
                  marginBottom: 14,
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
                  onPlay={pauseMainAudio}
                  style={{ width: "100%", display: "block", maxHeight: 360, background: "#0F0C0C" }}
                />
              </div>
            ) : (
              <div
                style={{
                  position: "relative",
                  borderRadius: 24,
                  overflow: "hidden",
                  border: "1px solid var(--hair-strong)",
                  boxShadow: "var(--shadow-float)",
                  marginBottom: 14,
                  height: 204,
                  background: "var(--surface-tint)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src="/images/hero-sanctuary.jpg"
                  alt=""
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.44,
                  }}
                />
                <div className="audible-cover-scrim" />
                <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "0 20px" }}>
                  <div className="label-pill-shloka" style={{ marginBottom: 8 }}>
                    {realAudioAvailable ? "ORIGINAL AUDIO" : "AUDIO PREVIEW"}
                  </div>
                  <h1
                    className="font-sacred verse-ink"
                    style={{
                      fontSize: "clamp(1.8rem, 5.6vw, 2.5rem)",
                      fontWeight: 700,
                      margin: "0 0 6px",
                      lineHeight: 1.3,
                      wordBreak: "break-word",
                    }}
                  >
                    {item.sanskrit}
                  </h1>
                  <div style={{ fontSize: "0.92rem", color: "var(--ink-2)", fontWeight: 700 }}>
                    {item.iast}
                  </div>
                </div>
              </div>
            )}

            {/* Explicit Audible Media Buttons: Always show "Only Audio"; show "Watch Video" whenever video exists */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginBottom: 18,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                id="btn-mode-audio-only"
                aria-pressed={mediaMode === "audio"}
                className={mediaMode === "audio" ? "btn-primary" : "btn-secondary"}
                onClick={() => handleModeSwitch("audio")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  padding: "10px 20px",
                  fontSize: "0.86rem",
                  fontWeight: 700,
                  borderRadius: 999,
                  boxShadow: mediaMode === "audio" ? "0 6px 18px rgba(155, 28, 36, 0.18)" : "none",
                }}
              >
                <Headphones size={16} />
                Only Audio
              </button>

              {videoAvailable && (
                <button
                  type="button"
                  id="btn-mode-with-video"
                  aria-pressed={mediaMode === "video"}
                  className={mediaMode === "video" ? "btn-primary" : "btn-secondary"}
                  onClick={() => handleModeSwitch("video")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                    padding: "10px 20px",
                    fontSize: "0.86rem",
                    fontWeight: 700,
                    borderRadius: 999,
                    borderColor: mediaMode === "video" ? undefined : "var(--gold)",
                    boxShadow: mediaMode === "video" ? "0 6px 18px rgba(155, 28, 36, 0.18)" : "none",
                  }}
                >
                  <Video size={16} />
                  Watch Video
                </button>
              )}
            </div>

            {/* Video mode: show bold title + clean Chapters jump (no duplicate audio scrubber) */}
            {videoAvailable && mediaMode === "video" ? (
              <div style={{ textAlign: "center", marginBottom: 22 }}>
                <h1 className="font-sacred verse-ink" style={{ fontSize: "1.9rem", fontWeight: 700, margin: "0 0 4px" }}>
                  {item.sanskrit}
                </h1>
                <div style={{ fontSize: "0.88rem", color: "var(--mute)", fontWeight: 600, marginBottom: 12 }}>
                  {item.iast}
                </div>
                <button
                  type="button"
                  id="btn-open-chapters-inline"
                  onClick={() => {
                    videoRef.current?.pause();
                    setViewTab("chapters");
                  }}
                  className="btn-ghost"
                  style={{ fontSize: "0.82rem", fontWeight: 700 }}
                >
                  All Chapters →
                </button>
              </div>
            ) : (
              <>
                {/* Iconic Audible Scrubber + Time */}
                <div style={{ marginBottom: 18 }}>
                  <input
                    type="range"
                    id="slider-audible-progress"
                    className="sanctuary-range"
                    min={0}
                    max={Math.max(1, shownDuration)}
                    step={0.5}
                    value={Math.min(shownTime, Math.max(1, shownDuration))}
                    onChange={(e) => {
                      if (isThisNameActive) seekTo(Number(e.target.value));
                    }}
                    aria-label="Seek audio position"
                  />
                  <div
                    className="font-mono-label"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.74rem",
                      color: "var(--mute)",
                      marginTop: 6,
                    }}
                  >
                    <span>{formatSeconds(shownTime)}</span>
                    <span>{isThisNameActive ? `-${formatSeconds(remaining)}` : "Tap Listen to play"}</span>
                  </div>
                </div>

                {/* Iconic Audible Transport Row: -10s | Big Listen/Saffron-Pause | +10s */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 26,
                    marginBottom: 18,
                  }}
                >
                  <button
                    type="button"
                    id="btn-audible-rew10"
                    className="icon-btn"
                    style={{ width: 48, height: 48 }}
                    disabled={!isThisNameActive}
                    onClick={() => skipBy(-10)}
                    aria-label="Rewind 10 seconds"
                    title="Rewind 10s"
                  >
                    <RotateCcw size={20} />
                  </button>

                  <button
                    type="button"
                    id="btn-play-meaning"
                    className={isThisPlaying ? "btn-pause-saffron" : "btn-primary"}
                    onClick={() => {
                      videoRef.current?.pause();
                      setMediaMode("audio");
                      if (isThisPlaying) {
                        togglePlayPause();
                      } else {
                        playNameMeaning(item.id);
                      }
                    }}
                    aria-label={isThisPlaying ? "Pause" : "Listen"}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: "50%",
                      padding: 0,
                      boxShadow: isThisPlaying
                        ? "0 10px 26px rgba(217, 107, 39, 0.25)"
                        : "0 12px 28px rgba(155, 28, 36, 0.25)",
                    }}
                  >
                    {isThisPlaying ? <Pause size={28} /> : <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />}
                  </button>

                  <button
                    type="button"
                    id="btn-audible-fwd10"
                    className="icon-btn"
                    style={{ width: 48, height: 48 }}
                    disabled={!isThisNameActive}
                    onClick={() => skipBy(10)}
                    aria-label="Forward 10 seconds"
                    title="Forward 10s"
                  >
                    <RotateCw size={20} />
                  </button>
                </div>

                {/* Clean Audible Utility Strip: Speed | Continuous | Chapters */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    padding: "10px 14px",
                    borderRadius: 16,
                    background: "var(--surface-soft)",
                    border: "1px solid var(--hair)",
                    marginBottom: 22,
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    id="btn-audible-speed"
                    onClick={cycleSpeed}
                    className="btn-ghost font-mono-label"
                    style={{ fontSize: "0.8rem", fontWeight: 700 }}
                  >
                    Speed {playbackRate}x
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
                    className={isStreamPlaying ? "btn-pause-saffron" : "btn-ghost"}
                    style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                  >
                    {isStreamPlaying ? <Pause size={14} /> : <ListMusic size={14} />}
                    {isStreamPlaying ? "Pause Continuous" : "Continuous Play"}
                  </button>

                  <button
                    type="button"
                    id="btn-open-chapters-inline"
                    onClick={() => setViewTab("chapters")}
                    className="btn-ghost"
                    style={{ fontSize: "0.8rem" }}
                  >
                    All Chapters →
                  </button>
                </div>
              </>
            )}

            {/* Meaning Panel (clean separate contrast) */}
            <div className="meaning-panel" style={{ marginBottom: 18 }}>
              <div className="label-pill-meaning">
                {lang === "hi" ? "अर्थ · MEANING" : "MEANING"}
              </div>
              <p
                className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`}
                style={{
                  margin: 0,
                  fontSize: "calc(1.1rem * var(--font-scale))",
                  lineHeight: 1.9,
                  color: "var(--ink)",
                  fontWeight: 500,
                }}
              >
                {lang === "hi" ? item.hindiMeaning : item.englishMeaning}
              </p>
            </div>

            {/* Collapsible Full Shloka Panel */}
            {shloka && (
              <div>
                <button
                  type="button"
                  id="btn-toggle-full-shloka"
                  onClick={() => setShowShloka((s) => !s)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "13px 18px",
                    background: "var(--surface-tint)",
                    border: "1px solid var(--hair-strong)",
                    borderRadius: showShloka ? "18px 18px 0 0" : 18,
                    color: "var(--crimson-deep)",
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <span>{lang === "hi" ? `मूल श्लोक ${shloka.id} · FULL SHLOKA` : `Full Shloka (${shloka.id})`}</span>
                  {showShloka ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>
                {showShloka && (
                  <div className="shloka-panel" style={{ borderTop: "none", borderRadius: "0 0 18px 18px" }}>
                    <p
                      className="font-shloka-serif verse-ink"
                      style={{
                        whiteSpace: "pre-line",
                        fontSize: "calc(1.32rem * var(--font-scale))",
                        lineHeight: 2.15,
                        margin: "0 0 10px",
                        textAlign: "center",
                      }}
                    >
                      {renderHighlightedShloka(shloka.sanskrit, item.sanskrit)}
                    </p>
                    <p style={{ whiteSpace: "pre-line", fontSize: "0.82rem", lineHeight: 1.64, color: "var(--mute)", margin: 0, textAlign: "center", fontStyle: "italic" }}>
                      {shloka.iast}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AMAZON AUDIBLE-STYLE SCROLLABLE CHAPTERS LIST (100-name quick jump, zero jump-to-top!) */}
      {viewTab === "chapters" && (
        <div
          ref={chaptersScrollRef}
          className="audible-scroll"
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px 18px 120px",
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
                const hasAud = hasBundledAudioHi(n.id);
                return (
                  <button
                    key={n.id}
                    ref={isSelected ? activeChapterRef : undefined}
                    type="button"
                    id={`chapter-row-${n.id}`}
                    className={`editorial-row ${isSelected ? "is-active" : ""}`}
                    style={{ alignItems: "center", padding: "14px 12px" }}
                    onClick={() => {
                      videoRef.current?.pause();
                      openNameDetail(n.id);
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
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Audible-style bar showing selected chapter — tap to open its Player & Meaning without losing list position */}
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
                border: "1.5px solid var(--gold)",
                background: "var(--surface-solid)",
                color: "var(--ink)",
                boxShadow: "var(--shadow-float)",
                cursor: "pointer",
              }}
            >
              <div style={{ textAlign: "left", minWidth: 0 }}>
                <div className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", fontWeight: 700 }}>
                  SELECTED · CHAPTER #{item.id}
                </div>
                <div className="font-sacred verse-ink" style={{ fontSize: "1.05rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {item.sanskrit}
                </div>
              </div>
              <span className="btn-primary" style={{ padding: "8px 14px", fontSize: "0.8rem", flexShrink: 0 }}>
                Open Player →
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
