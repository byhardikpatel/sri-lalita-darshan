"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Headphones,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { DHYANA_DATA } from "@/lib/data";
import { formatSeconds } from "@/lib/audio";

type DhyanaSection = "hub" | "keshadi" | "lahari" | "prayers" | "audio";
type PrayerFilter = "all" | "morning" | "evening" | "stotra";
type TextDisplayMode = "sanskrit" | "meaning" | "both";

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

  const [section, setSection] = useState<DhyanaSection>("hub");
  const [focusedStepId, setFocusedStepId] = useState<number>(1);
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>("all");
  const [textMode, setTextMode] = useState<TextDisplayMode>("both");

  const keshadi = DHYANA_DATA.keshadiPada;
  const lahari = DHYANA_DATA.lalitanandaLahari;
  const audioLibrary = DHYANA_DATA.audioLibrary ?? [];
  const totalAudioTracks = audioLibrary.reduce((sum, col) => sum + col.tracks.length, 0);

  const isKeshadiActive = currentTrack?.kind === "dhyana";
  const isKeshadiPlaying = isKeshadiActive && isPlaying;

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

  const openSection = (target: DhyanaSection) => {
    setSection(target);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Top Header */}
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
          {section !== "hub" ? (
            <button
              type="button"
              id="btn-dhyana-back-hub"
              className="btn-secondary"
              style={{ padding: "7px 14px", fontSize: "0.8rem", marginBottom: 10 }}
              onClick={() => openSection("hub")}
            >
              <ArrowLeft size={14} />
              {lang === "hi" ? "सभी ध्यान बॉक्स" : "All 4 Dhyana Sections"}
            </button>
          ) : (
            <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
              {lang === "hi" ? "आप यहाँ हैं · ध्यान व स्तोत्र" : "YOU ARE HERE · DHYANA & STOTRAS"}
            </div>
          )}

          <h1
            className="font-sacred"
            style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
          >
            {section === "hub"
              ? lang === "hi"
                ? "ध्यान, लहरी और स्तोत्र"
                : "Dhyana, Lahari & Stotras"
              : section === "keshadi"
              ? lang === "hi"
                ? keshadi.titleHi
                : keshadi.titleEn
              : section === "lahari"
              ? lang === "hi"
                ? lahari.titleHi
                : lahari.titleEn
              : section === "prayers"
              ? lang === "hi"
                ? "प्रार्थनाएँ और स्तोत्र"
                : "Prayers & Stotras"
              : lang === "hi"
              ? "पावन स्तोत्र ऑडियो लाइब्रेरी"
              : "Sacred Stotra Audio Library"}
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--mute)", margin: 0 }}>
            {section === "hub"
              ? lang === "hi"
                ? "नीचे दिए 4 ध्यान बॉक्स में से किसी को भी चुनें—एक टैप में शांत पाठ और असली ऑडियो खुल जाएगा।"
                : "Choose any of the 4 sacred sections below to enter a calm, flowing experience."
              : lang === "hi"
              ? "बिना पेज पलटे शांत PDF की तरह आराम से पढ़ें और जहाँ असली ऑडियो उपलब्ध है वहाँ सुनें।"
              : "Read continuously like a serene book, with genuine audio wherever available."}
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

      {/* HUB VIEW: 4 CLEAR VISUAL DHYANA BOXES FIRST */}
      {section === "hub" && (
        <section
          aria-label="Choose Dhyana Section"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {/* Box 1: Keshadi-Pada Dhyana */}
          <button
            type="button"
            id="dhyana-box-keshadi"
            className="card"
            onClick={() => openSection("keshadi")}
            style={{
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 14,
              padding: 0,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "relative", height: 120, width: "100%" }}>
              <img
                src={keshadi.image}
                alt="Keshadi-Pada Dhyana"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,14,10,0.12), rgba(20,14,10,0.72))" }} />
              <span
                className="font-mono-label"
                style={{
                  position: "absolute",
                  left: 16,
                  bottom: 12,
                  fontSize: "0.68rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(223,188,74,0.92)",
                  color: "#16120E",
                  fontWeight: 700,
                }}
              >
                🎧 असली हिंदी ऑडियो + पाठ
              </span>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <h2 className="font-sacred" style={{ fontSize: "1.3rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}>
                1. {lang === "hi" ? keshadi.titleHi : keshadi.titleEn}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: "0 0 12px", lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "सिर से चरणों तक 7 शांत चरण एक लगातार PDF प्रवाह में + आपका असली प्रातः ध्यान ऑडियो।"
                  : "All 7 crown-to-feet meditation steps in one continuous flow + original morning audio."}
              </p>
              <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
                {lang === "hi" ? "ध्यान खोलें" : "Open Dhyana"} <ArrowRight size={14} />
              </span>
            </div>
          </button>

          {/* Box 2: Sri Lalitananda Lahari */}
          <button
            type="button"
            id="dhyana-box-lahari"
            className="card"
            onClick={() => openSection("lahari")}
            style={{
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 14,
              padding: 0,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "relative", height: 120, width: "100%" }}>
              <img
                src={lahari.image}
                alt="Sri Lalitananda Lahari"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,14,10,0.12), rgba(20,14,10,0.78))" }} />
              <span
                className="font-mono-label"
                style={{
                  position: "absolute",
                  left: 16,
                  bottom: 12,
                  fontSize: "0.68rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.18)",
                  color: "#F5D77A",
                  border: "1px solid rgba(245,215,122,0.45)",
                  fontWeight: 700,
                }}
              >
                📖 24 हृदय-संवाद (पढ़ने के लिए)
              </span>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <h2 className="font-sacred" style={{ fontSize: "1.3rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}>
                2. {lang === "hi" ? lahari.titleHi : lahari.titleEn}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: "0 0 12px", lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "माँ ललिता से 24 आत्मीय हृदय-संवाद—एक साथ शांत डार्क मैन्युस्क्रिप्ट में पढ़ें।"
                  : "All 24 intimate heart-to-heart dialogues in one serene dark sanctuary manuscript."}
              </p>
              <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
                {lang === "hi" ? "संवाद पढ़ें" : "Read 24 Dialogues"} <ArrowRight size={14} />
              </span>
            </div>
          </button>

          {/* Box 3: Prayers & Stotras (6) */}
          <button
            type="button"
            id="dhyana-box-prayers"
            className="card"
            onClick={() => openSection("prayers")}
            style={{
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div className="path-num">
                  <BookOpen size={18} />
                </div>
                <span className="label-pill-shloka" style={{ marginBottom: 0 }}>
                  संस्कृत · अर्थ · दोनों
                </span>
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.3rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}>
                3. {lang === "hi" ? `प्रार्थनाएँ और स्तोत्र (${DHYANA_DATA.prayers.length})` : `Prayers & Stotras (${DHYANA_DATA.prayers.length})`}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "ललिता पञ्चरत्नम्, सौन्दर्यलहरी, चञ्चल मन, देव्यपराध क्षमापन — केवल संस्कृत, केवल अर्थ या दोनों एक साथ पढ़ें।"
                  : "Lalita Pancharatnam, Soundarya Lahari, Forgiveness Prayer & more — view Sanskrit only, Meaning only, or both."}
              </p>
            </div>
            <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
              {lang === "hi" ? "प्रार्थनाएँ खोलें" : "Open Prayers"} <ArrowRight size={14} />
            </span>
          </button>

          {/* Box 4: Sacred Stotra Audio Library (25 real MP3s) */}
          <button
            type="button"
            id="dhyana-box-audio"
            className="card"
            onClick={() => openSection("audio")}
            style={{
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div className="path-num">
                  <Headphones size={18} />
                </div>
                <span className="label-pill-meaning" style={{ marginBottom: 0 }}>
                  🎧 {totalAudioTracks} असली MP3s
                </span>
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.3rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}>
                4. {lang === "hi" ? `स्तोत्र ऑडियो लाइब्रेरी (${totalAudioTracks})` : `Stotra Audio Library (${totalAudioTracks})`}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "6 संस्कृत स्तोत्र पाठ, माँ ललिता स्तोत्र संग्रह (5), त्रिपुरसुन्दरी मानस पूजा (4) और शिवानन्दलहरी (10)।"
                  : "6 Sanskrit Stotras, Lalita Stotra Sangrah (5), Tripurasundari Manasa Puja (4) & Shivananda Lahari (10)."}
              </p>
            </div>
            <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
              {lang === "hi" ? "ऑडियो लाइब्रेरी खोलें" : "Open Audio Library"} <ArrowRight size={14} />
            </span>
          </button>
        </section>
      )}

      {/* VIEW 1: KESHADI-PADA — CONTINUOUS FLOWING PDF/AUDIBLE MANUSCRIPT */}
      {section === "keshadi" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 18 }} aria-label="Keshadi-Pada Flowing Reader">
          <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", border: "1px solid var(--hair-strong)", boxShadow: "var(--shadow-soft)" }}>
            <img
              src={keshadi.image}
              alt="Minimalist brass oil lamp beside red hibiscus petals"
              style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,18,12,0.10) 0%, rgba(24,18,12,0.78) 100%)" }} />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 16 }}>
              <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "#F7D28B", letterSpacing: "0.08em", marginBottom: 4 }}>
                CONTINUOUS FLOW · {keshadi.steps.length} SECTIONS · ORIGINAL HINDI AUDIO
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.48rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? keshadi.titleHi : keshadi.titleEn}
              </h2>
            </div>
          </div>

          {/* Sticky Audible-Style Audio Bar + Tanpura 🪕 Volume */}
          <div className="sticky-dhyana-player">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: isKeshadiActive || tanpuraOn ? 10 : 0 }}>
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
                  ) : lang === "hi" ? (
                    "प्रातः ध्यान सुनें (हिंदी ऑडियो)"
                  ) : (
                    "Listen Dhyana (Hindi Audio)"
                  )}
                </button>

                {isKeshadiActive && (
                  <>
                    <button type="button" className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => skipBy(-10)} aria-label="Rewind 10s">
                      <RotateCcw size={15} />
                    </button>
                    <button type="button" className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => skipBy(10)} aria-label="Forward 10s">
                      <RotateCw size={15} />
                    </button>
                  </>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button type="button" onClick={cycleSpeed} className="btn-ghost font-mono-label" style={{ fontSize: "0.75rem", fontWeight: 700, padding: "6px 9px" }}>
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

          {/* Opening Heart Invocation */}
          <div className="shloka-panel">
            <div className="label-pill-shloka">{lang === "hi" ? "प्रारम्भिक हृदय-आह्वान" : "OPENING INVOCATION"}</div>
            <p className="font-shloka-serif verse-ink" style={{ fontSize: "calc(1.16rem * var(--font-scale))", lineHeight: 2.0, margin: "0 0 10px" }}>
              {keshadi.openingVerse.sanskrit}
            </p>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0, lineHeight: 1.65 }}>
              {lang === "hi" ? keshadi.openingVerse.meaningHi : keshadi.openingVerse.meaningEn}
            </p>
          </div>

          {/* All 7 Steps Flowing Continuously */}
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
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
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

                  <h3 className="font-sacred" style={{ fontSize: "1.28rem", fontWeight: 700, color: "var(--ink)", margin: "0 0 8px", lineHeight: 1.4 }}>
                    {lang === "hi" ? step.labelHi : step.labelEn}
                  </h3>

                  <p className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`} style={{ fontSize: "calc(1.06rem * var(--font-scale))", lineHeight: 1.9, color: "var(--ink-2)", margin: 0 }}>
                    {lang === "hi" ? step.reflectionHi : step.reflectionEn}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* VIEW 2: SRI LALITANANDA LAHARI — ALL 24 DIALOGUES FLOWING (READING ONLY — NO FAKE AUDIO BUTTON) */}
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
            <img src={lahari.image} alt="Golden Sri Yantra glowing softly on obsidian stone" style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(22,18,16,0.18), rgba(22,18,16,0.96))" }} />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 16 }}>
              <div className="font-mono-label" style={{ fontSize: "0.7rem", color: "#DFBC4A", letterSpacing: "0.08em", marginBottom: 4 }}>
                ALL {lahari.dialogues.length} HEART-TO-HEART DIALOGUES · READING SANCTUARY
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.52rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? lahari.titleHi : lahari.titleEn}
              </h2>
            </div>
          </div>

          <div style={{ padding: "18px 20px 26px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
              <button
                type="button"
                className={`btn-secondary ${tanpuraOn ? "active-gold" : ""}`}
                style={{ padding: "8px 14px", fontSize: "0.8rem", background: "rgba(255,255,255,0.08)", color: "#F5D77A", borderColor: "rgba(223,188,74,0.38)" }}
                onClick={toggleTanpura}
              >
                🪕 {lang === "hi" ? "तानपुरा" : "Tanpura"} {tanpuraOn ? "ON" : "OFF"}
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
                  padding: "8px 16px",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Sparkles size={14} />
                Open Focus Mode
              </button>
            </div>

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

      {/* VIEW 3: PRAYERS & STOTRAS — 3-WAY READING MODE (SANSKRIT ONLY | MEANING ONLY | BOTH) + REAL AUDIO ONLY */}
      {section === "prayers" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-label="Devotional Prayers and Stotras">
          {/* 3-Way Reading Mode Selector */}
          <div className="card-flat" style={{ padding: "12px 14px" }}>
            <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--gold)", fontWeight: 700, marginBottom: 8 }}>
              {lang === "hi" ? "पढ़ने का तरीका चुनें · DISPLAY MODE" : "CHOOSE READING MODE"}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
              {(
                [
                  { id: "sanskrit", labelHi: "केवल संस्कृत", labelEn: "Sanskrit Only" },
                  { id: "meaning", labelHi: "केवल अर्थ", labelEn: "Meaning Only" },
                  { id: "both", labelHi: "संस्कृत + अर्थ", labelEn: "Both Together" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  id={`btn-prayer-display-${opt.id}`}
                  className={textMode === opt.id ? "btn-primary" : "btn-secondary"}
                  style={{ padding: "8px 8px", fontSize: "0.78rem", borderRadius: 12 }}
                  onClick={() => setTextMode(opt.id)}
                >
                  {lang === "hi" ? opt.labelHi : opt.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Chips */}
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
            const hasRealAudio = Boolean(p.audioHi && p.audioHi.trim());
            const pActive = currentTrack?.id === `prayer-${p.id}-${lang}` && isPlaying;
            const showSanskrit = textMode === "sanskrit" || textMode === "both";
            const showMeaning = textMode === "meaning" || textMode === "both";
            return (
              <div key={p.id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                      {p.category && (
                        <span className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", textTransform: "uppercase", fontWeight: 700 }}>
                          {p.category}
                        </span>
                      )}
                      {hasRealAudio ? (
                        <span className="font-mono-label" style={{ fontSize: "0.62rem", padding: "2px 7px", borderRadius: 999, background: "var(--crimson-soft)", color: "var(--crimson-deep)", fontWeight: 700 }}>
                          🎧 संस्कृत ऑडियो उपलब्ध
                        </span>
                      ) : (
                        <span className="font-mono-label" style={{ fontSize: "0.62rem", padding: "2px 7px", borderRadius: 999, background: "var(--surface-soft)", color: "var(--mute)", fontWeight: 600 }}>
                          📖 पाठ केवल
                        </span>
                      )}
                    </div>
                    <h3 className="font-sacred" style={{ fontSize: "1.26rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                      {lang === "hi" ? p.titleHi : p.titleEn}
                    </h3>
                  </div>

                  {/* ONLY show Play button when a genuine uploaded R2 MP3 exists */}
                  {hasRealAudio && (
                    <button
                      type="button"
                      className={pActive ? "btn-pause-saffron" : "btn-primary"}
                      style={{ padding: "8px 14px", fontSize: "0.78rem" }}
                      onClick={() => {
                        if (pActive) togglePlayPause();
                        else playDhyanaAudio(p.id);
                      }}
                      aria-label={pActive ? `Pause ${p.titleEn}` : `Listen ${p.titleEn}`}
                    >
                      {pActive ? <Pause size={14} /> : <Play size={13} fill="currentColor" />}
                      {pActive ? "Pause" : lang === "hi" ? "संस्कृत सुनें" : "Listen Sanskrit"}
                    </button>
                  )}
                </div>

                {showSanskrit && (
                  <div style={{ marginBottom: showMeaning ? 14 : 0 }}>
                    <p
                      className="font-shloka-serif"
                      style={{
                        whiteSpace: "pre-line",
                        fontSize: "calc(1.12rem * var(--font-scale))",
                        lineHeight: 1.98,
                        color: "var(--ink)",
                        margin: "0 0 8px",
                      }}
                    >
                      {p.sanskrit}
                    </p>
                    {p.iast && lang === "en" && (
                      <p style={{ whiteSpace: "pre-line", fontSize: "0.84rem", lineHeight: 1.65, color: "var(--mute)", fontStyle: "italic", margin: 0 }}>
                        {p.iast}
                      </p>
                    )}
                  </div>
                )}

                {showMeaning && (
                  <div className="meaning-panel" style={{ padding: "14px 16px", marginBottom: 0 }}>
                    <div className="label-pill-meaning" style={{ marginBottom: 6 }}>
                      {lang === "hi" ? "हिंदी अर्थ / भावार्थ" : "ENGLISH MEANING"}
                    </div>
                    <p className={lang === "hi" ? "font-dev" : ""} style={{ whiteSpace: "pre-line", fontSize: "0.95rem", lineHeight: 1.8, color: "var(--ink-2)", margin: 0 }}>
                      {lang === "hi" ? p.hindiMeaning || p.english : p.english}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* VIEW 4: SACRED AUDIO LIBRARY — ALL 25 REAL UPLOADED R2 STOTRA MP3s */}
      {section === "audio" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 18 }} aria-label="Sacred Stotra Audio Library">
          {audioLibrary.map((col) => (
            <div key={col.id} className="card">
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
                <div className="path-num" style={{ width: 40, height: 40 }}>
                  <Music size={18} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                    <h2 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                      {lang === "hi" ? col.titleHi : col.titleEn}
                    </h2>
                    <span className="font-mono-label" style={{ fontSize: "0.64rem", padding: "2px 8px", borderRadius: 999, background: "var(--gold-soft)", color: "var(--gold)", fontWeight: 700 }}>
                      {col.id === "sanskrit-stotras" ? "संस्कृत ऑडियो" : "हिंदी अर्थ ऑडियो"}
                    </span>
                  </div>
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
                          {col.id === "sanskrit-stotras" ? "Sanskrit Recitation · R2 Audio" : "Hindi Explanation · R2 Audio"}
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

      {/* Calm Volume Strip when Tanpura is ON outside Keshadi */}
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
