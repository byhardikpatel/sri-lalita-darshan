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
  Sparkles,
  StickyNote,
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
    currentTime,
    duration,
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

  const [viewTab, setViewTab] = useState<"player" | "chapters">("player");
  const [showShloka, setShowShloka] = useState(true);
  const [showSleepPicker, setShowSleepPicker] = useState(false);
  const [showNoteBox, setShowNoteBox] = useState(false);
  const [mediaMode, setMediaMode] = useState<"audio" | "video">("audio");
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [centuryIdx, setCenturyIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chaptersScrollRef = useRef<HTMLDivElement | null>(null);
  const activeChapterRef = useRef<HTMLDivElement | null>(null);
  const prevTabRef = useRef<"player" | "chapters">("player");

  // Honor requested mediaMode (audio vs video) when opening a name, falling back safely to audio if no video exists
  useEffect(() => {
    setVideoDuration(0);
    if (selectedNameId !== null) {
      const targetItem = getNameById(selectedNameId);
      if (targetItem && isVideoAvailableForName(targetItem) && preferredMediaMode === "video") {
        setMediaMode("video");
      } else {
        setMediaMode("audio");
      }
      if (viewTab === "player") {
        setCenturyIdx(Math.floor((selectedNameId - 1) / 100));
      }
    }
  }, [selectedNameId, preferredMediaMode, viewTab]);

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

      {/* TAB 1: AMAZON AUDIBLE-STYLE PLAYER + MEANING + DHYANA TIP + NOTE + SHLOKA */}
      {viewTab === "player" && (
        <div
          className="audible-scroll"
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 18px 120px",
          }}
        >
          <div style={{ maxWidth: 620, margin: "0 auto" }}>
            {/* Audible-style Artwork Card (default: Only Audio with picture) OR Video Player */}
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
                  onLoadedMetadata={(e) => {
                    const d = e.currentTarget.duration;
                    if (Number.isFinite(d) && d > 0) {
                      setVideoDuration(d);
                    }
                  }}
                  onPlay={pauseMainAudio}
                  style={{ width: "100%", display: "block", maxHeight: 360, background: "#0F0C0C" }}
                />
              </div>
            ) : (
              <div
                key={`art-${item.id}`}
                className={`fade-swap-200 ${isThisPlaying ? "audio-playing-halo" : ""}`}
                style={{
                  position: "relative",
                  borderRadius: 24,
                  overflow: "hidden",
                  border: isThisPlaying ? "1.5px solid var(--gold)" : "1px solid var(--hair-strong)",
                  boxShadow: "var(--shadow-float)",
                  marginBottom: 14,
                  height: 204,
                  background: "var(--surface-tint)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "border-color 0.25s ease",
                }}
              >
                <img
                  src="/images/maa-lalita-darshan.jpg"
                  alt="Maa Lalita Tripurasundari"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 22%",
                    opacity: 0.42,
                  }}
                />
                <div className="audible-cover-scrim" />
                <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "0 18px" }}>
                  <div className="label-pill-shloka" style={{ marginBottom: 8 }}>
                    {realAudioAvailable ? "AUDIO RECITATION" : "AUDIO PREVIEW"}
                  </div>
                  <h1
                    className="font-sacred verse-ink"
                    style={{
                      fontSize: "clamp(1.7rem, 5.4vw, 2.45rem)",
                      fontWeight: 700,
                      margin: "0 0 6px",
                      lineHeight: 1.3,
                      wordBreak: "break-word",
                    }}
                  >
                    {item.sanskrit}
                  </h1>
                  <div style={{ fontSize: "0.9rem", color: "var(--ink-2)", fontWeight: 700 }}>
                    {item.iast}
                  </div>
                </div>
              </div>
            )}

            {/* Explicit Audible Media Mode Buttons: Always "Only Audio"; conditional "Watch Video" */}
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

            {videoAvailable && mediaMode === "video" ? (
              <div style={{ textAlign: "center", marginBottom: 22 }}>
                <h1 className="font-sacred verse-ink" style={{ fontSize: "1.85rem", fontWeight: 700, margin: "0 0 4px" }}>
                  {item.sanskrit}
                </h1>
                <div style={{ fontSize: "0.88rem", color: "var(--mute)", fontWeight: 600, marginBottom: 12 }}>
                  {item.iast}
                  {videoDuration > 0 ? ` · ${formatSeconds(videoDuration)}` : ""}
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
                {/* Audible Scrubber + Time */}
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

                {/* Iconic Audible Transport Row: -10s | Big Listen / Soft Saffron Pause | +10s */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 28,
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
                    className={`${isThisPlaying ? "btn-pause-saffron audio-playing-halo" : "btn-primary"}`}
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
                        ? "0 10px 26px rgba(217, 107, 39, 0.28)"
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

                {/* Audible Bottom Utility Dock (mobile-safe 360px grid) */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))",
                    gap: 6,
                    padding: "10px",
                    borderRadius: 16,
                    background: "var(--surface-soft)",
                    border: "1px solid var(--hair)",
                    marginBottom: showSleepPicker ? 10 : 20,
                  }}
                >
                  <button
                    type="button"
                    id="btn-audible-speed"
                    onClick={cycleSpeed}
                    className="btn-ghost font-mono-label"
                    style={{ fontSize: "0.76rem", fontWeight: 700, justifyContent: "center", padding: "8px 6px" }}
                  >
                    {playbackRate}x Speed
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
                    style={{ padding: "8px 6px", fontSize: "0.76rem", justifyContent: "center" }}
                  >
                    {isStreamPlaying ? <Pause size={13} /> : <ListMusic size={13} />}
                    {isStreamPlaying ? "Pause Flow" : "Continuous"}
                  </button>

                  <button
                    type="button"
                    id="btn-audible-sleep"
                    onClick={() => setShowSleepPicker((s) => !s)}
                    className="btn-ghost"
                    style={{
                      fontSize: "0.76rem",
                      justifyContent: "center",
                      padding: "8px 6px",
                      color: sleepTimer !== "off" ? "var(--crimson-deep)" : undefined,
                      fontWeight: sleepTimer !== "off" ? 700 : undefined,
                    }}
                  >
                    <Moon size={13} />
                    {sleepLabel}
                  </button>

                  <button
                    type="button"
                    id="btn-audible-queue-add"
                    onClick={() => addToQueue(item.id)}
                    className="btn-ghost"
                    style={{ fontSize: "0.76rem", justifyContent: "center", padding: "8px 6px" }}
                  >
                    <ListPlus size={14} />
                    Up Next
                  </button>

                  <button
                    type="button"
                    id="btn-audible-note-toggle"
                    onClick={() => setShowNoteBox((s) => !s)}
                    className="btn-ghost"
                    style={{
                      fontSize: "0.76rem",
                      justifyContent: "center",
                      padding: "8px 6px",
                      color: existingNote ? "var(--gold)" : undefined,
                    }}
                  >
                    <StickyNote size={13} />
                    {existingNote ? "Notes ✓" : "Notes"}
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
                      marginBottom: 18,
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
                style={{ marginBottom: 18, padding: "14px 16px" }}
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

            {/* Meaning Panel (Noto Sans Devanagari — clean contrast separation) */}
            <div key={`meaning-${item.id}`} className="meaning-panel fade-swap-200" style={{ marginBottom: 14 }}>
              <div className="label-pill-meaning">
                {lang === "hi" ? "अर्थ · MEANING" : "MEANING"}
              </div>
              <p
                className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`}
                style={{
                  margin: 0,
                  fontSize: "calc(1.08rem * var(--font-scale))",
                  lineHeight: 1.9,
                  color: "var(--ink)",
                  fontWeight: 500,
                }}
              >
                {lang === "hi" ? item.hindiMeaning : item.englishMeaning}
              </p>
            </div>

            {/* Contemplation Tip ("पाठ के समय ध्यान" — from verified Bhaskararaya chunks) */}
            {item.dhyanaTipHi && (
              <div
                style={{
                  borderLeft: "3px solid var(--crimson)",
                  background: "var(--surface-tint)",
                  borderRadius: "0 16px 16px 0",
                  padding: "12px 16px",
                  marginBottom: 18,
                }}
              >
                <div
                  className="font-mono-label"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: "0.68rem",
                    color: "var(--crimson-deep)",
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  <Sparkles size={12} />
                  {lang === "hi" ? "पाठ के समय ध्यान" : "CONTEMPLATION CUE (HINDI)"}
                </div>
                <p
                  className="font-dev"
                  style={{
                    margin: 0,
                    fontSize: "calc(0.95rem * var(--font-scale))",
                    lineHeight: 1.75,
                    color: "var(--ink-2)",
                  }}
                >
                  {item.dhyanaTipHi}
                </p>
              </div>
            )}

            {/* Collapsible Full Shloka Panel (Tiro Devanagari Hindi Serif) */}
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
                    <p
                      style={{
                        whiteSpace: "pre-line",
                        fontSize: "0.82rem",
                        lineHeight: 1.64,
                        color: "var(--mute)",
                        margin: 0,
                        textAlign: "center",
                        fontStyle: "italic",
                      }}
                    >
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
