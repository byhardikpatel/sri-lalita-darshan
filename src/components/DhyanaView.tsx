"use client";

import { useState } from "react";
import {
  ArrowRight,
  Headphones,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { DHYANA_DATA } from "@/lib/data";
import { formatSeconds } from "@/lib/audio";

type DhyanaSection = "keshadi" | "lahari" | "prayers" | "audio";
type PrayerFilter = "all" | "morning" | "evening" | "stotra";

const SPEEDS = [0.75, 0.85, 1, 1.15, 1.25];

function EqWave() {
  return (
    <span className="eq-bars" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function DhyanaView() {
  const {
    lang,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    setPlaybackRate,
    togglePlayPause,
    playDhyanaAudio,
    playCustomTrack,
    seekTo,
    skipBy,
    openNameDetail,
    setFocusOpen,
    tanpuraOn,
    toggleTanpura,
    tanpuraVolume,
    setTanpuraVolume,
  } = useSanctuary();

  const [section, setSection] = useState<DhyanaSection>("keshadi");
  const [focusedStepId, setFocusedStepId] = useState<number>(1);
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>("all");

  const keshadi = DHYANA_DATA.keshadiPada;
  const lahari = DHYANA_DATA.lalitanandaLahari;
  const audioLibrary = DHYANA_DATA.audioLibrary ?? [];
  const totalAudioTracks = audioLibrary.reduce((sum, col) => sum + col.tracks.length, 0);

  const isKeshadiActive = currentTrack?.kind === "dhyana";
  const isKeshadiPlaying = isKeshadiActive && isPlaying;
  const isLahariActive = currentTrack?.kind === "lahari";
  const isLahariPlaying = isLahariActive && isPlaying;

  // Automatically highlight the active Keshadi-Pada section gently as audio plays
  const autoStepIndex =
    isKeshadiActive && duration > 1
      ? Math.min(
          keshadi.steps.length - 1,
          Math.floor((currentTime / duration) * keshadi.steps.length)
        )
      : null;
  const activeStepId =
    autoStepIndex !== null ? keshadi.steps[autoStepIndex]?.id ?? focusedStepId : focusedStepId;

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackRate);
    setPlaybackRate(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const visiblePrayers =
    prayerFilter === "all"
      ? DHYANA_DATA.prayers
      : DHYANA_DATA.prayers.filter((p) => (p.category || "stotra") === prayerFilter);

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Section Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
            {lang === "hi" ? "आप यहाँ हैं · ध्यान व स्तोत्र" : "YOU ARE HERE · DHYANA & STOTRAS"}
          </div>
          <h1
            className="font-sacred"
            style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
          >
            {lang === "hi" ? "ध्यान, लहरी और स्तोत्र" : "Dhyana, Lahari & Stotras"}
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "ऑडियो चलाएँ और बिना पेज पलटे पूरे श्लोक व ध्यान को एक शांत PDF की तरह पढ़ते चलें।"
              : "Press Listen and follow the entire sacred flow smoothly like an audiobook manuscript."}
          </p>
        </div>

        <button
          type="button"
          id="btn-open-focus-mode"
          className="btn-secondary"
          onClick={() => setFocusOpen(true)}
        >
          <Moon size={15} />
          Focus Mode
        </button>
      </div>

      {/* 4-Way Dhyana & Audio Sub-Tabs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 5,
          background: "var(--surface-soft)",
          border: "1px solid var(--hair)",
          borderRadius: 16,
          padding: 4,
        }}
        role="tablist"
        aria-label="Dhyana section"
      >
        {[
          { id: "keshadi" as DhyanaSection, label: lang === "hi" ? "केशादि-पाद" : "Dhyana" },
          { id: "lahari" as DhyanaSection, label: lang === "hi" ? "लहरी (24)" : "Lahari (24)" },
          { id: "prayers" as DhyanaSection, label: lang === "hi" ? `प्रार्थना (${DHYANA_DATA.prayers.length})` : `Prayers (${DHYANA_DATA.prayers.length})` },
          { id: "audio" as DhyanaSection, label: lang === "hi" ? `स्तोत्र (${totalAudioTracks})` : `Audio (${totalAudioTracks})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`dhyana-subtab-${tab.id}`}
            aria-selected={section === tab.id}
            onClick={() => setSection(tab.id)}
            style={{
              border: "none",
              borderRadius: 12,
              padding: "10px 4px",
              fontSize: "0.76rem",
              fontWeight: 700,
              cursor: "pointer",
              background: section === tab.id ? "var(--surface-solid)" : "transparent",
              color: section === tab.id ? "var(--crimson-deep)" : "var(--mute)",
              boxShadow: section === tab.id ? "0 2px 10px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: KESHADI-PADA — CONTINUOUS FLOWING PDF/AUDIBLE MANUSCRIPT (NO NEXT 1-2-3 CLUTTER) */}
      {section === "keshadi" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 18 }} aria-label="Keshadi-Pada Flowing Reader">
          {/* Calm Visual Header Banner */}
          <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", border: "1px solid var(--hair-strong)", boxShadow: "var(--shadow-soft)" }}>
            <img
              src={keshadi.image}
              alt="Minimalist brass oil lamp beside red hibiscus petals"
              style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(24,18,12,0.10) 0%, rgba(24,18,12,0.78) 100%)",
              }}
            />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 16 }}>
              <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "#F7D28B", letterSpacing: "0.08em", marginBottom: 4 }}>
                CONTINUOUS FLOW · {keshadi.steps.length} SECTIONS · {keshadi.duration}
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.48rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? keshadi.titleHi : keshadi.titleEn}
              </h2>
            </div>
          </div>

          {/* Sticky Audible-Style Audio Bar (stays accessible as you scroll the whole manuscript) */}
          <div className="sticky-dhyana-player">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: isKeshadiActive ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  id="btn-play-keshadi"
                  className={isKeshadiPlaying ? "btn-pause-saffron" : "btn-primary"}
                  style={{ padding: "9px 18px", fontSize: "0.84rem" }}
                  onClick={() => {
                    if (isKeshadiPlaying) togglePlayPause();
                    else playDhyanaAudio("keshadi");
                  }}
                >
                  {isKeshadiPlaying ? <Pause size={15} /> : <Play size={14} fill="currentColor" />}
                  {isKeshadiPlaying ? (
                    <>
                      Pause <EqWave />
                    </>
                  ) : (
                    lang === "hi" ? "प्रातः ध्यान सुनें" : "Listen Dhyana"
                  )}
                </button>

                {isKeshadiActive && (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() => skipBy(-10)}
                      aria-label="Rewind 10s"
                    >
                      <RotateCcw size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() => skipBy(10)}
                      aria-label="Forward 10s"
                    >
                      <RotateCw size={15} />
                    </button>
                  </>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  onClick={cycleSpeed}
                  className="btn-ghost font-mono-label"
                  style={{ fontSize: "0.75rem", fontWeight: 700, padding: "6px 9px" }}
                >
                  {playbackRate}x
                </button>
                <button
                  type="button"
                  id="btn-dhyana-tanpura"
                  className={`btn-secondary ${tanpuraOn ? "active-gold" : ""}`}
                  style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                  onClick={toggleTanpura}
                >
                  <span aria-hidden="true" style={{ fontSize: "0.95rem" }}>🪕</span>
                  {lang === "hi" ? "तानपुरा" : "Tanpura"} {tanpuraOn ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            {/* Inline Tanpura Volume Slider right inside the Sticky Bar whenever Tanpura is ON */}
            {tanpuraOn && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  borderRadius: 12,
                  background: "var(--gold-soft)",
                  marginBottom: isKeshadiActive ? 10 : 0,
                }}
              >
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink)", whiteSpace: "nowrap" }}>
                  🪕 {lang === "hi" ? "तानपुरा आवाज़" : "Tanpura Vol"}
                </span>
                <input
                  type="range"
                  className="sanctuary-range"
                  min={0.02}
                  max={0.22}
                  step={0.01}
                  value={tanpuraVolume}
                  onChange={(e) => setTanpuraVolume(Number(e.target.value))}
                  aria-label="Tanpura volume"
                  style={{ flex: 1 }}
                />
                <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--ink-2)", minWidth: 34, textAlign: "right" }}>
                  {Math.round((tanpuraVolume / 0.22) * 100)}%
                </span>
              </div>
            )}

            {isKeshadiActive && (
              <div>
                <input
                  type="range"
                  className="sanctuary-range"
                  min={0}
                  max={Math.max(1, duration)}
                  step={0.5}
                  value={Math.min(currentTime, Math.max(1, duration))}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  aria-label="Seek Dhyana audio"
                />
                <div className="font-mono-label" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--mute)", marginTop: 4 }}>
                  <span>{formatSeconds(currentTime)}</span>
                  <span>-{formatSeconds(Math.max(0, duration - currentTime))}</span>
                </div>
              </div>
            )}
          </div>

          {/* Opening Heart Invocation (like Page 1 of the PDF) */}
          <div className="shloka-panel">
            <div className="label-pill-shloka">
              {lang === "hi" ? "प्रारम्भिक हृदय-आह्वान" : "OPENING INVOCATION"}
            </div>
            <p
              className="font-shloka-serif verse-ink"
              style={{
                fontSize: "calc(1.16rem * var(--font-scale))",
                lineHeight: 2.0,
                margin: "0 0 10px",
              }}
            >
              {keshadi.openingVerse.sanskrit}
            </p>
            <p
              className={lang === "hi" ? "font-dev" : ""}
              style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0, lineHeight: 1.65 }}
            >
              {lang === "hi" ? keshadi.openingVerse.meaningHi : keshadi.openingVerse.meaningEn}
            </p>
          </div>

          {/* ALL 7 STEPS FLOWING CONTINUOUSLY LIKE A SERENE PDF MANUSCRIPT */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {keshadi.steps.map((step, index) => {
              const isReading = activeStepId === step.id;
              return (
                <article
                  key={step.id}
                  id={`dhyana-step-${step.id}`}
                  className={`flowing-verse-block ${isReading ? "is-reading" : ""}`}
                  onClick={() => setFocusedStepId(step.id)}
                  style={{ cursor: "pointer" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      marginBottom: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span
                        className="font-mono-label"
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: "50%",
                          background: isReading ? "var(--crimson)" : "var(--surface-soft)",
                          color: isReading ? "#FFFFFF" : "var(--crimson-deep)",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {index + 1}
                      </span>
                      <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700 }}>
                        {step.range}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: "3px 8px", fontSize: "0.75rem" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        openNameDetail(step.startId);
                      }}
                    >
                      {lang === "hi" ? "नाम पढ़ें" : "Open Names"}
                      <ArrowRight size={13} />
                    </button>
                  </div>

                  <h3
                    className="font-sacred"
                    style={{
                      fontSize: "1.28rem",
                      fontWeight: 700,
                      color: "var(--ink)",
                      margin: "0 0 8px",
                      lineHeight: 1.4,
                    }}
                  >
                    {lang === "hi" ? step.labelHi : step.labelEn}
                  </h3>

                  <p
                    className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`}
                    style={{
                      fontSize: "calc(1.06rem * var(--font-scale))",
                      lineHeight: 1.9,
                      color: "var(--ink-2)",
                      margin: 0,
                    }}
                  >
                    {lang === "hi" ? step.reflectionHi : step.reflectionEn}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: SRI LALITANANDA LAHARI — ALL 24 DIALOGUES FLOWING CONTINUOUSLY */}
      {section === "lahari" && (
        <section
          style={{
            borderRadius: 26,
            overflow: "hidden",
            border: "1px solid var(--hair-strong)",
            background: "#161210",
            color: "#F2EAE1",
            boxShadow: "var(--shadow-soft)",
          }}
          aria-label="Sri Lalitananda Lahari Flowing Dialogues"
        >
          <div style={{ position: "relative" }}>
            <img
              src={lahari.image}
              alt="Golden Sri Yantra glowing softly on obsidian stone"
              style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(22,18,16,0.18), rgba(22,18,16,0.96))",
              }}
            />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 16 }}>
              <div className="font-mono-label" style={{ fontSize: "0.7rem", color: "#DFBC4A", letterSpacing: "0.08em", marginBottom: 4 }}>
                ALL {lahari.dialogues.length} HEART-TO-HEART DIALOGUES · CONTINUOUS FLOW
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.52rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? lahari.titleHi : lahari.titleEn}
              </h2>
            </div>
          </div>

          <div style={{ padding: "18px 20px 26px" }}>
            {/* Quick-Jump Pills + Audio Controls */}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
              <button
                type="button"
                id="btn-play-lahari"
                className={isLahariPlaying ? "btn-pause-saffron" : ""}
                onClick={() => {
                  if (isLahariPlaying) togglePlayPause();
                  else playDhyanaAudio("lahari");
                }}
                style={
                  isLahariPlaying
                    ? undefined
                    : {
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        background: "#DFBC4A",
                        color: "#15120F",
                        border: "none",
                        borderRadius: 999,
                        padding: "10px 18px",
                        fontSize: "0.84rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }
                }
              >
                {isLahariPlaying ? <Pause size={15} /> : <Headphones size={15} />}
                {isLahariPlaying ? "Pause" : "Listen Contemplation"}
              </button>
              <button
                type="button"
                onClick={() => setFocusOpen(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  background: "transparent",
                  color: "#F2EAE1",
                  border: "1px solid rgba(255,255,255,0.26)",
                  borderRadius: 999,
                  padding: "9px 16px",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Open Focus Mode
              </button>
            </div>

            {/* Quick-jump strip (scrolls smoothly to any dialogue without hiding the others) */}
            <div className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 14, borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: 18 }}>
              {lahari.dialogues.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => scrollToElement(`lahari-dialogue-${d.id}`)}
                  className="font-mono-label"
                  style={{
                    borderRadius: 999,
                    border: "1px solid rgba(223,188,74,0.32)",
                    background: "rgba(255,255,255,0.05)",
                    color: "#F5D77A",
                    fontSize: "0.72rem",
                    padding: "5px 11px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    fontWeight: 600,
                  }}
                >
                  #{d.id}
                </button>
              ))}
            </div>

            {/* ALL 24 DIALOGUES FLOWING SEAMLESSLY */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {lahari.dialogues.map((d) => (
                <article
                  key={d.id}
                  id={`lahari-dialogue-${d.id}`}
                  style={{
                    padding: "16px 18px",
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.09)",
                    borderLeft: "3px solid #DFBC4A",
                    scrollMarginTop: 110,
                  }}
                >
                  <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "#B8ADA1", marginBottom: 4 }}>
                    DIALOGUE {d.id} OF {lahari.dialogues.length}
                  </div>
                  <div style={{ fontSize: "0.94rem", fontWeight: 700, color: "#DFBC4A", marginBottom: 8 }}>
                    {lang === "hi" ? d.titleHi : d.titleEn}
                  </div>
                  <p className="font-sacred" style={{ fontSize: "1.12rem", lineHeight: 1.88, color: "#F6EFE7", margin: 0, fontWeight: 500 }}>
                    “{lang === "hi" ? d.textHi : d.textEn}”
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: PRAYERS & STOTRAS (ALL 6 VERIFIED PRAYERS WITH REAL R2 AUDIO) */}
      {section === "prayers" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 14 }} aria-label="Devotional Prayers and Stotras">
          <div className="no-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
            {(
              [
                { id: "all", label: `All (${DHYANA_DATA.prayers.length})` },
                { id: "morning", label: "Morning" },
                { id: "evening", label: "Evening" },
                { id: "stotra", label: "Stotras" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`chip ${prayerFilter === f.id ? "active" : ""}`}
                onClick={() => setPrayerFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {visiblePrayers.map((p) => {
            const pActive = currentTrack?.id === `prayer-${p.id}-${lang}` && isPlaying;
            return (
              <div key={p.id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      {p.category && (
                        <span className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", textTransform: "uppercase", fontWeight: 700 }}>
                          {p.category}
                        </span>
                      )}
                      {p.audioHi && p.audioHi.includes("/stotras/") && (
                        <span className="font-mono-label" style={{ fontSize: "0.62rem", padding: "2px 7px", borderRadius: 999, background: "var(--crimson-soft)", color: "var(--crimson-deep)", fontWeight: 700 }}>
                          ORIGINAL AUDIO
                        </span>
                      )}
                    </div>
                    <h3 className="font-sacred" style={{ fontSize: "1.26rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                      {lang === "hi" ? p.titleHi : p.titleEn}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className={`icon-btn ${pActive ? "is-playing-saffron" : ""}`}
                    onClick={() => {
                      if (pActive) togglePlayPause();
                      else playDhyanaAudio(p.id);
                    }}
                    aria-label={pActive ? `Pause ${p.titleEn}` : `Play ${p.titleEn}`}
                  >
                    {pActive ? <Pause size={15} /> : <Play size={14} fill="currentColor" style={{ marginLeft: 1 }} />}
                  </button>
                </div>

                <p
                  className="font-shloka-serif"
                  style={{
                    whiteSpace: "pre-line",
                    fontSize: "calc(1.12rem * var(--font-scale))",
                    lineHeight: 1.98,
                    color: "var(--ink)",
                    margin: "0 0 12px",
                  }}
                >
                  {p.sanskrit}
                </p>

                {p.iast && lang === "en" && (
                  <p style={{ whiteSpace: "pre-line", fontSize: "0.84rem", lineHeight: 1.65, color: "var(--mute)", fontStyle: "italic", margin: "0 0 12px" }}>
                    {p.iast}
                  </p>
                )}

                {lang === "hi" && p.hindiMeaning && (
                  <div className="meaning-panel" style={{ padding: "12px 14px", marginBottom: 0 }}>
                    <div className="label-pill-meaning" style={{ marginBottom: 6 }}>
                      भावार्थ
                    </div>
                    <p className="font-dev" style={{ whiteSpace: "pre-line", fontSize: "0.94rem", lineHeight: 1.78, color: "var(--ink-2)", margin: 0 }}>
                      {p.hindiMeaning}
                    </p>
                  </div>
                )}

                {(lang === "en" || !p.hindiMeaning) && (
                  <p style={{ whiteSpace: "pre-line", fontSize: "0.92rem", lineHeight: 1.7, color: "var(--ink-2)", margin: 0 }}>
                    {p.english}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 4: SACRED AUDIO LIBRARY — ALL 25 NEWLY UPLOADED DRIVE STOTRA MP3s ON R2 */}
      {section === "audio" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 18 }} aria-label="Sacred Stotra Audio Library">
          {audioLibrary.map((col) => (
            <div key={col.id} className="card">
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
                <div className="path-num" style={{ width: 40, height: 40 }}>
                  <Music size={18} />
                </div>
                <div>
                  <h2 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, margin: "0 0 3px", color: "var(--ink)" }}>
                    {lang === "hi" ? col.titleHi : col.titleEn}
                  </h2>
                  <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0 }}>
                    {lang === "hi" ? col.subtitleHi : col.subtitleEn}
                  </p>
                </div>
              </div>

              <div className="editorial-list">
                {col.tracks.map((tr, idx) => {
                  const isThis = currentTrack?.id === tr.id;
                  const isRowPlaying = isThis && isPlaying;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      className={`editorial-row ${isThis ? "is-active" : ""}`}
                      style={{ alignItems: "center", padding: "12px 10px" }}
                      onClick={() => {
                        if (isRowPlaying) {
                          togglePlayPause();
                        } else {
                          playCustomTrack({
                            id: tr.id,
                            kind: "prayer",
                            title: lang === "hi" ? tr.titleHi : tr.titleEn,
                            subtitle: lang === "hi" ? col.titleHi : col.titleEn,
                            src: tr.src,
                          });
                        }
                      }}
                    >
                      <div className="name-index" style={{ minWidth: 34, height: 34, fontSize: "0.74rem" }}>
                        {isRowPlaying ? <EqWave /> : idx + 1}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="font-sacred" style={{ fontSize: "1.02rem", color: "var(--ink)", lineHeight: 1.35 }}>
                          {lang === "hi" ? tr.titleHi : tr.titleEn}
                        </div>
                        <div className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--mute)" }}>
                          Cloudflare R2 · Original Audio
                        </div>
                      </div>
                      <span className={`icon-btn ${isRowPlaying ? "is-playing-saffron" : ""}`} style={{ width: 34, height: 34, flexShrink: 0 }}>
                        {isRowPlaying ? <Pause size={14} /> : <Play size={13} fill="currentColor" style={{ marginLeft: 1 }} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Calm Volume Strip (when Tanpura is ON in non-keshadi tabs too) */}
      {tanpuraOn && section !== "keshadi" && (
        <div className="card-tinted" style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px" }}>
          <span aria-hidden="true" style={{ fontSize: "1.1rem" }}>🪕</span>
          <span style={{ fontSize: "0.82rem", fontWeight: 700, whiteSpace: "nowrap" }}>
            {lang === "hi" ? "तानपुरा आवाज़" : "Tanpura Volume"}
          </span>
          <input
            type="range"
            className="sanctuary-range"
            min={0.02}
            max={0.22}
            step={0.01}
            value={tanpuraVolume}
            onChange={(e) => setTanpuraVolume(Number(e.target.value))}
            aria-label="Tanpura drone volume"
          />
          <span className="font-mono-label" style={{ fontSize: "0.74rem", color: "var(--mute)", minWidth: 36, textAlign: "right" }}>
            {Math.round((tanpuraVolume / 0.22) * 100)}%
          </span>
        </div>
      )}
    </div>
  );
}
