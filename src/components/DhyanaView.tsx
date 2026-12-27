"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { DHYANA_DATA } from "@/lib/data";
import { formatSeconds } from "@/lib/audio";
import { DownloadButton } from "./DownloadButton";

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
  const [activeLahariId, setActiveLahariId] = useState<number>(1);
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>("all");
  const [textMode, setTextMode] = useState<TextDisplayMode>("both");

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

  const openSection = (target: DhyanaSection) => {
    setSection(target);
    if (typeof window !== "undefined") {
      if (target !== "hub") {
        window.history.pushState({ dhyanaView: target }, "", `#dhyana-${target}`);
      } else if (window.location.hash.startsWith("#dhyana-")) {
        window.history.pushState(null, "", "#dhyana");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handle phone/browser Back button & tapping bottom/top Dhyana tab to return to Dhyana Hub
  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash.replace(/^#/, "").toLowerCase();
      if (h === "dhyana-keshadi") setSection("keshadi");
      else if (h === "dhyana-lahari") setSection("lahari");
      else if (h === "dhyana-prayers") setSection("prayers");
      else if (h === "dhyana-audio") setSection("audio");
      else if (h === "dhyana") {
        setSection("hub");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    const onResetToHub = () => {
      setSection("hub");
      if (window.location.hash.startsWith("#dhyana-")) {
        window.history.pushState(null, "", "#dhyana");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    syncFromHash();
    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("sld-dhyana-reset", onResetToHub);
    return () => {
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("sld-dhyana-reset", onResetToHub);
    };
  }, []);

  const categoryLabel = (cat?: string) => {
    if (cat === "morning") return lang === "hi" ? "प्रातः प्रार्थना" : "Morning";
    if (cat === "evening") return lang === "hi" ? "संध्या प्रार्थना" : "Evening";
    return lang === "hi" ? "पावन स्तोत्र" : "Stotra";
  };

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Clean, Minimal Top Action Row (extra top clearance so never clipped behind sticky header) */}
      {section !== "hub" ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            paddingTop: 10,
            marginTop: 2,
          }}
        >
          <button
            type="button"
            id="btn-dhyana-back-hub"
            className="btn-secondary"
            style={{ padding: "8px 14px", fontSize: "0.82rem" }}
            onClick={() => {
              if (typeof window !== "undefined" && window.location.hash.startsWith("#dhyana-")) {
                window.history.back();
              } else {
                openSection("hub");
              }
            }}
          >
            <ArrowLeft size={15} />
            {lang === "hi" ? "सभी 4 ध्यान" : "All 4 Dhyanas"}
          </button>

          <button
            type="button"
            id="btn-open-focus-mode"
            className="btn-secondary"
            style={{ padding: "8px 14px", fontSize: "0.82rem" }}
            onClick={() => setFocusOpen(true)}
          >
            <Moon size={14} />
            Focus Mode
          </button>
        </div>
      ) : null}

      {/* Clean Section Title */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 220 }}>
          <img
            src="/images/maa-lalita-lotus.jpg"
            alt="Maa Lalita Mahatripurasundari"
            className="tab-darshan-thumb"
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            {section === "hub" && (
              <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
                {lang === "hi" ? "ध्यान व स्तोत्र" : "DHYANA & STOTRAS"}
              </div>
            )}

          <h1
            className="font-sacred"
            style={{ fontSize: "1.88rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)", lineHeight: 1.25 }}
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
              ? "स्तोत्र ऑडियो लाइब्रेरी"
              : "Stotra Audio Library"}
          </h1>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}>
            {section === "hub"
              ? lang === "hi"
                ? "नीचे 4 सरल विभाग हैं—किसी एक पर टैप करके शांति से पढ़ें या सुनें।"
                : "Choose any of the 4 calm sections below to read or listen."
              : section === "keshadi"
              ? lang === "hi"
                ? "सिर से चरणों तक 7 शांत चरण—एक साथ पढ़ें और असली हिंदी ऑडियो सुनें।"
                : "7 crown-to-feet meditation steps with original Hindi audio."
              : section === "lahari"
              ? lang === "hi"
                ? "माँ ललिता से 24 आत्मीय संवाद—आराम से नीचे स्क्रॉल करके पढ़ें।"
                : "24 intimate heart-to-heart dialogues—scroll and read peacefully."
              : section === "prayers"
              ? lang === "hi"
                ? "अपनी पसंद से संस्कृत, सरल अर्थ या दोनों एक साथ पढ़ें।"
                : "Read Sanskrit, clear meaning, or both together."
              : lang === "hi"
              ? "सभी 25 असली स्तोत्र ऑडियो—किसी भी पाठ पर टैप करके सुनें।"
              : "All 25 original stotra audio tracks—tap any track to listen."}
          </p>
          </div>
        </div>

        {section === "hub" && (
          <button
            type="button"
            id="btn-open-focus-mode"
            className="btn-secondary"
            style={{ padding: "8px 14px", fontSize: "0.82rem" }}
            onClick={() => setFocusOpen(true)}
          >
            <Moon size={14} />
            Focus Mode
          </button>
        )}
      </div>

      {/* HUB VIEW: 4 CLEAR VISUAL DHYANA BOXES */}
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
            className="card hub-card-glow"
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
                {lang === "hi" ? "🎧 हिंदी ऑडियो + पाठ" : "🎧 Hindi Audio + Guide"}
              </span>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <h2 className="font-sacred" style={{ fontSize: "1.22rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi"
                  ? "1. सिर से चरणों तक रूप-ध्यान (केशादि-पाद ध्यान)"
                  : "1. Crown-to-Feet Form Meditation (Keshadi-Pada)"}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.85rem", color: "var(--mute)", margin: "0 0 12px", lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "माँ ललिता के सौम्य रूप का 7 शांत चरणों में ध्यान + असली प्रातः ध्यान ऑडियो।"
                  : "7 calm crown-to-feet meditation steps + original morning Hindi audio."}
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
            className="card hub-card-glow"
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
                {lang === "hi" ? "🎧 24 संवाद + पूरा ऑडियो" : "🎧 24 Dialogues + Full Audio"}
              </span>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <h2 className="font-sacred" style={{ fontSize: "1.22rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi"
                  ? "2. माँ से सीधा हृदय-संवाद (श्रीललितानन्दलहरी)"
                  : "2. Heart-to-Heart Dialogues (Sri Lalitananda Lahari)"}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.85rem", color: "var(--mute)", margin: "0 0 12px", lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "सरल हिंदी में माँ से 24 आत्मीय संवाद + पूरा ऑडियो (शिवानन्दलहरी से प्रेरित)।"
                  : "24 intimate heart dialogues in simple Hindi + full audio (inspired by Shivananda Lahari)."}
              </p>
              <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
                {lang === "hi" ? "संवाद पढ़ें व सुनें" : "Read & Listen"} <ArrowRight size={14} />
              </span>
            </div>
          </button>

          {/* Box 3: Prayers & Stotras (6) */}
          <button
            type="button"
            id="dhyana-box-prayers"
            className="card hub-card-glow"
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
                  {lang === "hi" ? "संस्कृत · अर्थ · दोनों" : "Sanskrit · Meaning"}
                </span>
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.22rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi"
                  ? `3. दैनिक प्रार्थनाएँ और स्तोत्र (${DHYANA_DATA.prayers.length} पाठ)`
                  : `3. Daily Prayers & Hymns (${DHYANA_DATA.prayers.length} Stotras)`}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.85rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "ललिता पञ्चरत्नम्, सौन्दर्यलहरी, चञ्चल मन, क्षमा-प्रार्थना — सरल हिंदी अर्थ के साथ।"
                  : "Lalita Pancharatnam, Soundarya Lahari, Forgiveness Prayer & more with clear meanings."}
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
            className="card hub-card-glow"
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
                  {lang === "hi" ? `🎧 ${totalAudioTracks} असली MP3s` : `🎧 ${totalAudioTracks} MP3 Tracks`}
                </span>
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.22rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi"
                  ? `4. सुनने के लिए 25 स्तोत्र (ऑडियो लाइब्रेरी)`
                  : `4. Listen to 25 Chants (Audio Library)`}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.85rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}>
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

      {/* VIEW 1: KESHADI-PADA — CONTINUOUS FLOWING MANUSCRIPT */}
      {section === "keshadi" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-label="Keshadi-Pada Flowing Reader">
          <div style={{ position: "relative", borderRadius: 22, overflow: "hidden", border: "1px solid var(--hair-strong)", boxShadow: "var(--shadow-soft)" }}>
            <img
              src={keshadi.image}
              alt="Minimalist brass oil lamp beside red hibiscus petals"
              style={{ width: "100%", height: 155, objectFit: "cover", display: "block" }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,18,12,0.10) 0%, rgba(24,18,12,0.80) 100%)" }} />
            <div style={{ position: "absolute", left: 20, right: 20, bottom: 14 }}>
              <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "#F7D28B", letterSpacing: "0.06em", marginBottom: 4 }}>
                {lang === "hi"
                  ? `${keshadi.steps.length} चरण · लगातार पाठ व असली हिंदी ऑडियो`
                  : `${keshadi.steps.length} STEPS · CONTINUOUS FLOW & HINDI AUDIO`}
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.42rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? keshadi.titleHi : keshadi.titleEn}
              </h2>
            </div>
          </div>

          {/* Sticky Audible-Style Audio Bar + Tanpura 🪕 Volume */}
          <div className="sticky-dhyana-player">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: isKeshadiActive || tanpuraOn ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  id="btn-play-keshadi"
                  className={isKeshadiPlaying ? "btn-pause-saffron" : "btn-primary"}
                  style={{ padding: "9px 16px", fontSize: "0.84rem" }}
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
                    "Play Dhyana"
                  )}
                </button>

                <DownloadButton
                  id="btn-download-keshadi-audio"
                  url={keshadi.audioHi}
                  filename="Keshadi_Pada_Dhyana.mp3"
                  ariaLabel="Download Audio"
                  variant="icon"
                  kind="audio"
                />

                {keshadi.pdfUrl && (
                  <DownloadButton
                    id="btn-download-keshadi-pdf"
                    url={keshadi.pdfUrl}
                    filename="Sri_Lalita_Keshadi_Pada_Dhyana_Final_Print_Ready.pdf"
                    label="Printable PDF"
                    ariaLabel="Download Keshadi-Pada Dhyana Printable PDF"
                    variant="pill"
                    kind="pdf"
                  />
                )}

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
                  Tanpura {tanpuraOn ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            <div className={`tanpura-drawer ${tanpuraOn ? "is-open" : ""}`} style={{ marginBottom: tanpuraOn && isKeshadiActive ? 10 : 0 }}>
              <div className="tanpura-drawer-inner">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 12px",
                    borderRadius: 12,
                    background: "var(--gold-soft)",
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
              </div>
            </div>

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

          {/* Honest Authorship & Source Note Card (Matching Sri Lalitananda Lahari) */}
          <div
            style={{
              padding: "13px 15px",
              borderRadius: 16,
              background: "var(--gold-soft)",
              border: "1px solid rgba(223,188,74,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>
                {lang === "hi" ? "दिल की बात" : "A HEARTFELT NOTE"}
              </div>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.82rem", lineHeight: 1.66, color: "var(--ink-2)", margin: 0 }}>
                {lang === "hi"
                  ? "यह केशादि-पाद ध्यान किसी किताब या शास्त्र से कॉपी नहीं किया गया है—मैंने इसे रोज़ सुबह माँ के शांत ध्यान के लिए अपने दिल के सरल शब्दों में खुद लिखा है। इसका हर एक भाव श्री ललिता सहस्रनाम के 1,000 पावन नामों, आचार्य भास्करराय के ‘सौभाग्य भास्कर’ और सौन्दर्य लहरी से लिया गया है—ताकि कोई भी प्रेम से पढ़ और सुन सके।"
                  : "This Keshadi-Pada Dhyana isn’t copied from any single book—I wrote it myself in simple, everyday heartfelt words for quiet morning contemplation of Maa. Every single detail is lovingly drawn from the 1,000 sacred names of Sri Lalita Sahasranama, Acharya Bhaskararaya’s ‘Saubhagya Bhaskara’, and Saundarya Lahari."}{" "}
                <strong style={{ color: "var(--ink)", whiteSpace: "nowrap" }}>— By Hardik Patel</strong>
              </p>
            </div>
            <img
              src="/images/hardik-patel.jpg"
              alt="Hardik Patel"
              width={46}
              height={46}
              loading="lazy"
              style={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                objectFit: "cover",
                border: "1.5px solid #DFBC4A",
                flexShrink: 0,
              }}
            />
          </div>

          {/* Opening Heart Invocation */}
          <div className="shloka-panel">
            <div className="label-pill-shloka">{lang === "hi" ? "प्रारम्भिक हृदय-आह्वान" : "OPENING INVOCATION"}</div>
            <p className="font-shloka-serif verse-ink" style={{ fontSize: "calc(1.14rem * var(--font-scale))", lineHeight: 1.98, margin: "0 0 10px" }}>
              {lang === "hi" ? keshadi.openingVerse.sanskrit : keshadi.openingVerse.meaningEn}
            </p>
            {lang === "hi" && (
              <p className="font-dev" style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0, lineHeight: 1.6 }}>
                {keshadi.openingVerse.meaningHi}
              </p>
            )}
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

                  <h3 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, color: "var(--ink)", margin: "0 0 8px", lineHeight: 1.4 }}>
                    {lang === "hi" ? step.labelHi : step.labelEn}
                  </h3>

                  <p className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`} style={{ whiteSpace: "pre-line", fontSize: "calc(1.04rem * var(--font-scale))", lineHeight: 1.88, color: "var(--ink-2)", margin: 0 }}>
                    {lang === "hi" ? step.reflectionHi : step.reflectionEn}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* VIEW 2: SRI LALITANANDA LAHARI — ALL 24 DIALOGUES + COMPLETE REAL AUDIO + TRANSPARENT SOURCE NOTE */}
      {section === "lahari" && (
        <section
          style={{
            borderRadius: 24,
            overflow: "hidden",
            border: "1px solid var(--hair-strong)",
            background: "#161210",
            color: "#F2EAE1",
            boxShadow: "var(--shadow-soft)",
          }}
          aria-label="Sri Lalitananda Lahari Flowing Dialogues"
        >
          <div style={{ position: "relative" }}>
            <img src={lahari.image} alt="Golden Sri Yantra glowing softly on obsidian stone" style={{ width: "100%", height: 155, objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(22,18,16,0.18), rgba(22,18,16,0.96))" }} />
            <div style={{ position: "absolute", left: 20, right: 20, bottom: 14 }}>
              <div className="font-mono-label" style={{ fontSize: "0.7rem", color: "#DFBC4A", letterSpacing: "0.06em", marginBottom: 4 }}>
                {lang === "hi"
                  ? `सभी ${lahari.dialogues.length} हृदय-संवाद · असली हिंदी ऑडियो सहित`
                  : `ALL ${lahari.dialogues.length} HEART-TO-HEART DIALOGUES · COMPLETE AUDIO`}
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.48rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? lahari.titleHi : lahari.titleEn}
              </h2>
            </div>
          </div>

          <div style={{ padding: "16px 18px 24px" }}>
            {/* Sticky Audible-Style Full Audio Bar for Sri Lalitananda Lahari */}
            <div className="sticky-lahari-player">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: isLahariActive ? 10 : 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    id="btn-play-lahari"
                    className={isLahariPlaying ? "btn-pause-saffron" : "btn-primary"}
                    style={{ padding: "9px 16px", fontSize: "0.84rem" }}
                    onClick={() => {
                      if (isLahariPlaying) togglePlayPause();
                      else playDhyanaAudio("lahari");
                    }}
                  >
                    {isLahariPlaying ? <Pause size={15} /> : <Play size={14} fill="currentColor" />}
                    {isLahariPlaying ? (
                      <>
                        Pause <EqWave />
                      </>
                    ) : (
                      "Play Full Audio (24)"
                    )}
                  </button>

                  {lahari.audioHi && (
                    <DownloadButton
                      id="btn-download-lahari-audio"
                      url={lahari.audioHi}
                      filename="Sri_Lalitananda_Lahari.mp3"
                      ariaLabel="Download Audio"
                      variant="icon"
                      tone="dark"
                      kind="audio"
                    />
                  )}

                  {lahari.pdfUrl && (
                    <DownloadButton
                      id="btn-download-lahari-pdf"
                      url={lahari.pdfUrl}
                      filename="Sri_Lalitananda_Lahari_Print_Ready.pdf"
                      label="Printable PDF"
                      ariaLabel="Download Sri Lalitananda Lahari Printable PDF"
                      variant="pill"
                      tone="dark"
                      kind="pdf"
                    />
                  )}

                  {isLahariActive && (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 34, height: 34, background: "rgba(255,255,255,0.08)", color: "#F5D77A", borderColor: "rgba(223,188,74,0.35)" }}
                        onClick={() => skipBy(-10)}
                        aria-label="Rewind 10s"
                      >
                        <RotateCcw size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 34, height: 34, background: "rgba(255,255,255,0.08)", color: "#F5D77A", borderColor: "rgba(223,188,74,0.35)" }}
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
                    className="font-mono-label"
                    style={{
                      background: "transparent",
                      border: "1px solid rgba(255,255,255,0.18)",
                      borderRadius: 999,
                      color: "#F2EAE1",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      padding: "5px 10px",
                      cursor: "pointer",
                    }}
                  >
                    {playbackRate}x
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${tanpuraOn ? "active-gold" : ""}`}
                    style={{
                      padding: "6px 12px",
                      fontSize: "0.76rem",
                      background: tanpuraOn ? "rgba(223,188,74,0.22)" : "rgba(255,255,255,0.08)",
                      color: "#F5D77A",
                      borderColor: "rgba(223,188,74,0.42)",
                    }}
                    onClick={toggleTanpura}
                  >
                    🪕 Tanpura {tanpuraOn ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              {isLahariActive && (
                <div>
                  <input
                    type="range"
                    className="sanctuary-range"
                    min={0}
                    max={Math.max(1, duration)}
                    step={0.5}
                    value={Math.min(currentTime, Math.max(1, duration))}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    aria-label="Seek Sri Lalitananda Lahari audio"
                  />
                  <div className="font-mono-label" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#B8ADA1", marginTop: 4 }}>
                    <span>{formatSeconds(currentTime)}</span>
                    <span>-{formatSeconds(Math.max(0, duration - currentTime))}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Clear Honest Authorship & Inspiration Note (Shivananda Lahari Reference + Hardik Cropped Portrait) */}
            <div
              style={{
                padding: "13px 15px",
                borderRadius: 16,
                background: "rgba(223,188,74,0.09)",
                border: "1px solid rgba(223,188,74,0.30)",
                marginBottom: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 14,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="font-mono-label" style={{ fontSize: "0.66rem", color: "#DFBC4A", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>
                  {lang === "hi" ? "भाव-निवेदन एवं प्रेरणा-स्रोत" : "NOTE ON AUTHORSHIP & INSPIRATION"}
                </div>
                <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.82rem", lineHeight: 1.66, color: "#ECE4DA", margin: 0 }}>
                  {lang === "hi"
                    ? "जगद्गुरु आदि शंकराचार्य की ‘शिवानन्दलहरी’ पढ़ने के बाद उसी भक्ति-भावना से प्रेरित होकर मैंने माँ ललिता के लिए ये 24 हृदय-संवाद सरल बोलचाल की हिंदी में लिखे हैं (इसमें संस्कृत श्लोक नहीं हैं)—जिन्हें आप रोज़ सुबह प्रेम से पढ़ और सुन सकते हैं।"
                    : "After reading Adi Shankaracharya’s ‘Shivananda Lahari’, inspired by its devotion, I wrote these 24 heart-to-heart dialogues for Maa Lalita in simple everyday Hindi (no Sanskrit verses)—meant to be read and listened to every morning."}{" "}
                  <strong style={{ color: "#F5D77A", whiteSpace: "nowrap" }}>— By Hardik Patel</strong>
                </p>
              </div>
              <img
                src="/images/hardik-patel.jpg"
                alt="Hardik Patel"
                width={46}
                height={46}
                loading="lazy"
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1.5px solid #DFBC4A",
                  flexShrink: 0,
                }}
              />
            </div>

            {/* Clean Dialogue Jump Label + Scrollable Number Strip */}
            <div style={{ fontSize: "0.76rem", color: "#C8BEB3", fontWeight: 600, marginBottom: 8 }}>
              {lang === "hi" ? "सीधे संवाद पर जाएँ (1–24):" : "Jump to dialogue (1–24):"}
            </div>

            <div
              className="no-scrollbar"
              style={{
                display: "flex",
                gap: 6,
                overflowX: "auto",
                paddingBottom: 14,
                borderBottom: "1px solid rgba(255,255,255,0.12)",
                marginBottom: 18,
              }}
            >
              {lahari.dialogues.map((d) => {
                const isSelected = activeLahariId === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setActiveLahariId(d.id);
                      scrollToElement(`lahari-dialogue-${d.id}`);
                    }}
                    className="font-mono-label"
                    style={{
                      borderRadius: 999,
                      border: isSelected ? "1px solid #DFBC4A" : "1px solid rgba(223,188,74,0.28)",
                      background: isSelected ? "#DFBC4A" : "rgba(255,255,255,0.06)",
                      color: isSelected ? "#161210" : "#F5D77A",
                      fontSize: "0.74rem",
                      minWidth: 34,
                      padding: "6px 10px",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      fontWeight: 700,
                    }}
                  >
                    {d.id}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {lahari.dialogues.map((d) => (
                <article
                  key={d.id}
                  id={`lahari-dialogue-${d.id}`}
                  onClick={() => setActiveLahariId(d.id)}
                  style={{
                    padding: "16px 18px",
                    borderRadius: 16,
                    background: activeLahariId === d.id ? "rgba(223,188,74,0.08)" : "rgba(255,255,255,0.04)",
                    border: activeLahariId === d.id ? "1px solid rgba(223,188,74,0.34)" : "1px solid rgba(255,255,255,0.09)",
                    borderLeft: "3px solid #DFBC4A",
                    scrollMarginTop: 110,
                  }}
                >
                  <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "#B8ADA1", marginBottom: 4 }}>
                    {lang === "hi"
                      ? `संवाद ${d.id} / ${lahari.dialogues.length}`
                      : `DIALOGUE ${d.id} OF ${lahari.dialogues.length}`}
                  </div>
                  <div style={{ fontSize: "0.98rem", fontWeight: 700, color: "#DFBC4A", marginBottom: 8 }}>
                    {d.id}. {lang === "hi" ? d.titleHi : d.titleEn}
                  </div>
                  <p className="font-sacred" style={{ whiteSpace: "pre-line", fontSize: "1.08rem", lineHeight: 1.88, color: "#F6EFE7", margin: 0, fontWeight: 500 }}>
                    {lang === "hi" ? d.textHi : d.textEn}
                  </p>
                </article>
              ))}
            </div>

            <div className="font-sacred" style={{ textAlign: "center", color: "#DFBC4A", fontSize: "0.96rem", marginTop: 22, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
              ॥ श्रीमातृचरणारविन्दार्पणमस्तु • श्रीललिता महात्रिपुरसुन्दर्यै नमः ॥
            </div>
          </div>
        </section>
      )}

      {/* VIEW 3: PRAYERS & STOTRAS — CLEAN UNIFIED CONTROLS + 100% BILINGUAL + NO ENGLISH LEAK IN HINDI */}
      {section === "prayers" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-label="Devotional Prayers and Stotras">
          {/* Single Clean Unified Control Panel */}
          <div className="card-flat" style={{ padding: "14px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Row 1: Category Filter (100% Bilingual) */}
            <div className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto" }}>
              {(
                [
                  { id: "all", hi: `सभी (${DHYANA_DATA.prayers.length})`, en: `All (${DHYANA_DATA.prayers.length})` },
                  { id: "morning", hi: "प्रातः", en: "Morning" },
                  { id: "evening", hi: "संध्या", en: "Evening" },
                  { id: "stotra", hi: "स्तोत्र", en: "Stotras" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`chip ${prayerFilter === f.id ? "active" : ""}`}
                  style={{ fontSize: "0.8rem", padding: "6px 13px" }}
                  onClick={() => setPrayerFilter(f.id)}
                >
                  {lang === "hi" ? f.hi : f.en}
                </button>
              ))}
            </div>

            {/* Row 2: Clean Segmented Pill for Sanskrit / Meaning / Both */}
            <div>
              <div style={{ fontSize: "0.72rem", color: "var(--mute)", fontWeight: 700, marginBottom: 6 }}>
                {lang === "hi" ? "संस्कृत श्लोक कैसे पढ़ें:" : "How to read Sanskrit stotras:"}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 4,
                  padding: 4,
                  borderRadius: 14,
                  background: "var(--surface-soft)",
                  border: "1px solid var(--hair)",
                }}
              >
                {(
                  [
                    { id: "sanskrit", labelHi: "केवल संस्कृत", labelEn: "Sanskrit" },
                    { id: "meaning", labelHi: "केवल अर्थ", labelEn: "Meaning" },
                    { id: "both", labelHi: "दोनों साथ", labelEn: "Both" },
                  ] as const
                ).map((opt) => {
                  const active = textMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      id={`btn-prayer-display-${opt.id}`}
                      onClick={() => setTextMode(opt.id)}
                      style={{
                        border: "none",
                        borderRadius: 10,
                        padding: "9px 6px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        background: active ? "var(--crimson)" : "transparent",
                        color: active ? "#FFFFFF" : "var(--ink-2)",
                        boxShadow: active ? "0 4px 12px rgba(155, 27, 48, 0.22)" : "none",
                        transition: "background 0.16s ease, color 0.16s ease",
                      }}
                    >
                      {lang === "hi" ? opt.labelHi : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Prayer Cards */}
          {visiblePrayers.map((p) => {
            const hasRealAudio = Boolean(p.audioHi && p.audioHi.trim());
            const isSanskritPrayer = Boolean(p.iast && p.iast.trim());
            const pActive = currentTrack?.id === `prayer-${p.id}-${lang}` && isPlaying;
            const showSanskrit = isSanskritPrayer && (textMode === "sanskrit" || textMode === "both");
            const showMeaning = !isSanskritPrayer || textMode === "meaning" || textMode === "both";

            return (
              <div key={p.id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, flexWrap: "wrap" }}>
                      <span className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--gold)", fontWeight: 700 }}>
                        {categoryLabel(p.category)}
                      </span>
                      {hasRealAudio && (
                        <span className="font-mono-label" style={{ fontSize: "0.64rem", padding: "2px 8px", borderRadius: 999, background: "var(--crimson-soft)", color: "var(--crimson-deep)", fontWeight: 700 }}>
                          {lang === "hi" ? "🎧 ऑडियो उपलब्ध" : "🎧 Audio"}
                        </span>
                      )}
                    </div>
                    <h3 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, margin: 0, color: "var(--ink)", lineHeight: 1.35 }}>
                      {lang === "hi" ? p.titleHi : p.titleEn}
                    </h3>
                  </div>

                  {/* ONLY show Play + Download buttons when a genuine uploaded R2 MP3 exists */}
                  {hasRealAudio && (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <DownloadButton
                        url={p.audioHi}
                        filename={`${p.id.replace(/[^a-z0-9]+/gi, "_")}.mp3`}
                        ariaLabel="Download Audio"
                        variant="icon"
                        kind="audio"
                      />
                      <button
                        type="button"
                        className={pActive ? "btn-pause-saffron" : "btn-primary"}
                        style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                        onClick={() => {
                          if (pActive) togglePlayPause();
                          else playDhyanaAudio(p.id);
                        }}
                        aria-label={pActive ? `Pause ${p.titleEn}` : `Listen ${p.titleEn}`}
                      >
                        {pActive ? <Pause size={14} /> : <Play size={13} fill="currentColor" />}
                        {pActive ? "Pause" : "Play"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Sanskrit Verses (only for Sanskrit stotras) */}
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

                {/* Meaning / Heart Prayer Text — Strictly Hindi in हिं mode, Strictly English in EN mode */}
                {showMeaning && (
                  <div className={isSanskritPrayer ? "meaning-panel" : ""} style={isSanskritPrayer ? { padding: "14px 16px", marginBottom: 0 } : undefined}>
                    {isSanskritPrayer && (
                      <div className="label-pill-meaning" style={{ marginBottom: 6 }}>
                        {lang === "hi" ? "सरल हिंदी अर्थ" : "ENGLISH MEANING"}
                      </div>
                    )}
                    <p
                      className={lang === "hi" ? "font-dev" : ""}
                      style={{
                        whiteSpace: "pre-line",
                        fontSize: isSanskritPrayer ? "0.95rem" : "calc(1.06rem * var(--font-scale))",
                        lineHeight: 1.85,
                        color: isSanskritPrayer ? "var(--ink-2)" : "var(--ink)",
                        margin: 0,
                      }}
                    >
                      {lang === "hi" ? p.hindiMeaning || p.sanskrit : p.english}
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
                    <h2 className="font-sacred" style={{ fontSize: "1.22rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                      {lang === "hi" ? col.titleHi : col.titleEn}
                    </h2>
                    <span className="font-mono-label" style={{ fontSize: "0.64rem", padding: "2px 8px", borderRadius: 999, background: "var(--gold-soft)", color: "var(--gold)", fontWeight: 700 }}>
                      {col.id === "sanskrit-stotras"
                        ? lang === "hi"
                          ? "संस्कृत ऑडियो"
                          : "Sanskrit Audio"
                        : lang === "hi"
                        ? "हिंदी अर्थ ऑडियो"
                        : "Hindi Audio"}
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
                    <div
                      key={tr.id}
                      role="button"
                      tabIndex={0}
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
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (isRowPlaying) togglePlayPause();
                          else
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
                          {col.id === "sanskrit-stotras"
                            ? lang === "hi"
                              ? "संस्कृत पाठ"
                              : "Sanskrit Recitation"
                            : lang === "hi"
                            ? "हिंदी भावार्थ"
                            : "Hindi Explanation"}
                        </div>
                      </div>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                        <DownloadButton
                          url={tr.src}
                          filename={`${tr.id.replace(/[^a-z0-9]+/gi, "_")}.mp3`}
                          ariaLabel="Download Audio"
                          variant="icon"
                          kind="audio"
                        />
                        <span className={`icon-btn ${isRowPlaying ? "is-playing-saffron" : ""}`} style={{ width: 34, height: 34, flexShrink: 0 }}>
                          {isRowPlaying ? <Pause size={14} /> : <Play size={13} fill="currentColor" style={{ marginLeft: 1 }} />}
                        </span>
                      </div>
                    </div>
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
