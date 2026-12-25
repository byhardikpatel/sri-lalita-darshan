"use client";

import { useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Moon,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { DHYANA_DATA } from "@/lib/data";

type DhyanaSection = "keshadi" | "lahari" | "prayers";
type PrayerFilter = "all" | "morning" | "evening" | "stotra";

export function DhyanaView() {
  const {
    lang,
    currentTrack,
    isPlaying,
    togglePlayPause,
    playDhyanaAudio,
    openNameDetail,
    setFocusOpen,
    tanpuraOn,
    toggleTanpura,
    tanpuraVolume,
    setTanpuraVolume,
  } = useSanctuary();

  const [section, setSection] = useState<DhyanaSection>("keshadi");
  const [stepIdx, setStepIdx] = useState(0);
  const [activeDialogueId, setActiveDialogueId] = useState(1);
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>("all");

  const keshadi = DHYANA_DATA.keshadiPada;
  const lahari = DHYANA_DATA.lalitanandaLahari;
  const currentStep = keshadi.steps[stepIdx] ?? keshadi.steps[0];
  const activeDialogueIdx = Math.max(
    0,
    lahari.dialogues.findIndex((d) => d.id === activeDialogueId)
  );
  const activeDialogue = lahari.dialogues[activeDialogueIdx] ?? lahari.dialogues[0];

  const isKeshadiPlaying = currentTrack?.kind === "dhyana" && isPlaying;
  const isLahariPlaying = currentTrack?.kind === "lahari" && isPlaying;

  const visiblePrayers =
    prayerFilter === "all"
      ? DHYANA_DATA.prayers
      : DHYANA_DATA.prayers.filter((p) => (p.category || "stotra") === prayerFilter);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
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
            {lang === "hi" ? "आप यहाँ हैं · ध्यान मार्ग" : "YOU ARE HERE · DHYANA PATH"}
          </div>
          <h1
            className="font-sacred"
            style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
          >
            {lang === "hi" ? "ध्यान और प्रार्थना" : "Dhyana & Prayer"}
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "केशादि-पाद ध्यान, श्रीललितानन्दलहरी के सभी 24 संवाद और पावन स्तोत्र।"
              : "Keshadi-Pada Dhyana, all 24 Sri Lalitananda Lahari dialogues, and devotional prayers."}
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

      {/* Clear 3-Way Dhyana Menu */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 6,
          background: "var(--surface-soft)",
          border: "1px solid var(--hair)",
          borderRadius: 16,
          padding: 4,
        }}
        role="tablist"
        aria-label="Dhyana section"
      >
        {[
          { id: "keshadi" as DhyanaSection, label: lang === "hi" ? "केशादि-पाद (7)" : "Keshadi-Pada" },
          { id: "lahari" as DhyanaSection, label: lang === "hi" ? `लहरी (${lahari.dialogues.length})` : `Lahari (${lahari.dialogues.length})` },
          { id: "prayers" as DhyanaSection, label: lang === "hi" ? `प्रार्थनाएँ (${DHYANA_DATA.prayers.length})` : `Prayers (${DHYANA_DATA.prayers.length})` },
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
              padding: "10px 6px",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
              background: section === tab.id ? "var(--surface-solid)" : "transparent",
              color: section === tab.id ? "var(--crimson-deep)" : "var(--mute)",
              boxShadow: section === tab.id ? "0 2px 10px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* KESHADI-PADA: Calm 1-Step-at-a-Time Guided Reader */}
      {section === "keshadi" && (
        <section className="card" style={{ padding: 0, overflow: "hidden" }} aria-label="Keshadi-Pada Guided Reader">
          <div style={{ position: "relative" }}>
            <img
              src={keshadi.image}
              alt="Minimalist brass oil lamp beside red hibiscus petals"
              style={{ width: "100%", height: 184, objectFit: "cover", display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(24,18,12,0.05) 0%, rgba(24,18,12,0.68) 100%)",
              }}
            />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 16 }}>
              <div
                className="font-mono-label"
                style={{ fontSize: "0.7rem", color: "#F7D28B", letterSpacing: "0.08em", marginBottom: 4 }}
              >
                STEP {stepIdx + 1} OF {keshadi.steps.length} · {currentStep.range}
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.42rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? keshadi.titleHi : keshadi.titleEn}
              </h2>
            </div>
          </div>

          <div style={{ padding: "22px 22px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, flexWrap: "wrap" }} aria-label="Choose meditation step">
              {keshadi.steps.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepIdx(i)}
                  className="font-mono-label"
                  aria-current={i === stepIdx ? "step" : undefined}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    border: i === stepIdx ? "1.5px solid var(--gold)" : "1px solid var(--hair-strong)",
                    background: i === stepIdx ? "var(--gold-soft)" : i < stepIdx ? "var(--crimson-soft)" : "transparent",
                    color: i === stepIdx ? "var(--ink)" : "var(--mute)",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <div style={{ minHeight: 150, marginBottom: 20 }}>
              <h3 className="font-sacred" style={{ fontSize: "1.44rem", fontWeight: 700, color: "var(--ink)", margin: "0 0 12px", lineHeight: 1.4 }}>
                {lang === "hi" ? currentStep.labelHi : currentStep.labelEn}
              </h3>
              <p
                className={`scaled-sacred ${lang === "hi" ? "font-dev" : ""}`}
                style={{ fontSize: "calc(1.1rem * var(--font-scale))", lineHeight: 1.92, color: "var(--ink-2)", margin: "0 0 14px" }}
              >
                {lang === "hi" ? currentStep.reflectionHi : currentStep.reflectionEn}
              </p>

              <button type="button" className="btn-ghost" style={{ paddingLeft: 0 }} onClick={() => openNameDetail(currentStep.startId)}>
                {lang === "hi" ? `संबंधित नाम पढ़ें (${currentStep.range})` : `Read related names (${currentStep.range})`}
                <ArrowRight size={15} />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
                paddingTop: 16,
                paddingBottom: 16,
                borderTop: "1px solid var(--hair)",
                borderBottom: "1px solid var(--hair)",
                marginBottom: 18,
              }}
            >
              <button
                type="button"
                id="btn-play-keshadi"
                className={isKeshadiPlaying ? "btn-pause-saffron" : "btn-primary"}
                onClick={() => {
                  if (isKeshadiPlaying) togglePlayPause();
                  else playDhyanaAudio("keshadi");
                }}
              >
                {isKeshadiPlaying ? <Pause size={15} /> : <Play size={14} fill="currentColor" />}
                {isKeshadiPlaying ? "Pause" : "Listen (Original Dhyana Audio)"}
              </button>

              <button
                type="button"
                id="btn-dhyana-tanpura"
                className={`btn-secondary ${tanpuraOn ? "active-gold" : ""}`}
                onClick={toggleTanpura}
              >
                {tanpuraOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
                Tanpura {tanpuraOn ? "ON" : "OFF"}
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                className="btn-secondary"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                style={{ opacity: stepIdx === 0 ? 0.4 : 1 }}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (stepIdx < keshadi.steps.length - 1) setStepIdx((i) => i + 1);
                  else setSection("lahari");
                }}
              >
                {stepIdx < keshadi.steps.length - 1 ? "Next Step" : "Continue to Lahari"}
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SRI LALITANANDA LAHARI (ALL 24 DIALOGUES) */}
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
          aria-label="Sri Lalitananda Lahari"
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
                ALL {lahari.dialogues.length} HEART-TO-HEART DIALOGUES · {lahari.duration}
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.52rem", fontWeight: 700, margin: 0, color: "#FFFFFF" }}>
                {lang === "hi" ? lahari.titleHi : lahari.titleEn}
              </h2>
            </div>
          </div>

          <div style={{ padding: "18px 22px 24px" }}>
            <div className="no-scrollbar" style={{ display: "flex", gap: 7, overflowX: "auto", paddingBottom: 14 }}>
              {lahari.dialogues.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveDialogueId(d.id)}
                  className="font-mono-label"
                  style={{
                    borderRadius: 999,
                    border: activeDialogueId === d.id ? "1.5px solid #DFBC4A" : "1px solid rgba(255,255,255,0.18)",
                    background: activeDialogueId === d.id ? "rgba(223,188,74,0.2)" : "rgba(255,255,255,0.05)",
                    color: activeDialogueId === d.id ? "#F5D77A" : "#CBC0B4",
                    fontSize: "0.74rem",
                    padding: "6px 12px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    fontWeight: 600,
                  }}
                >
                  #{d.id}
                </button>
              ))}
            </div>

            <div style={{ padding: "16px 0 20px", borderTop: "1px solid rgba(255,255,255,0.12)" }}>
              <div className="font-mono-label" style={{ fontSize: "0.7rem", color: "#B8ADA1", marginBottom: 4 }}>
                DIALOGUE {activeDialogue.id} OF {lahari.dialogues.length}
              </div>
              <div style={{ fontSize: "0.96rem", fontWeight: 700, color: "#DFBC4A", marginBottom: 10 }}>
                {lang === "hi" ? activeDialogue.titleHi : activeDialogue.titleEn}
              </div>
              <p className="font-sacred" style={{ fontSize: "1.16rem", lineHeight: 1.88, color: "#F6EFE7", margin: 0, fontWeight: 600 }}>
                “{lang === "hi" ? activeDialogue.textHi : activeDialogue.textEn}”
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                disabled={activeDialogueIdx <= 0}
                onClick={() => {
                  const prev = lahari.dialogues[activeDialogueIdx - 1];
                  if (prev) setActiveDialogueId(prev.id);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  background: "rgba(255,255,255,0.08)",
                  color: "#F2EAE1",
                  border: "1px solid rgba(255,255,255,0.18)",
                  borderRadius: 999,
                  padding: "8px 14px",
                  fontSize: "0.8rem",
                  cursor: activeDialogueIdx > 0 ? "pointer" : "default",
                  opacity: activeDialogueIdx > 0 ? 1 : 0.4,
                }}
              >
                <ChevronLeft size={15} />
                Prev
              </button>
              <button
                type="button"
                disabled={activeDialogueIdx >= lahari.dialogues.length - 1}
                onClick={() => {
                  const next = lahari.dialogues[activeDialogueIdx + 1];
                  if (next) setActiveDialogueId(next.id);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  background: "rgba(255,255,255,0.08)",
                  color: "#F2EAE1",
                  border: "1px solid rgba(255,255,255,0.18)",
                  borderRadius: 999,
                  padding: "8px 14px",
                  fontSize: "0.8rem",
                  cursor: activeDialogueIdx < lahari.dialogues.length - 1 ? "pointer" : "default",
                  opacity: activeDialogueIdx < lahari.dialogues.length - 1 ? 1 : 0.4,
                }}
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
                        padding: "11px 20px",
                        fontSize: "0.88rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }
                }
              >
                {isLahariPlaying ? <Pause size={15} /> : <Headphones size={15} />}
                {isLahariPlaying ? "Pause Audio" : "Listen Contemplation"}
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
                  padding: "10px 18px",
                  fontSize: "0.86rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Open Focus Mode
              </button>
            </div>
          </div>
        </section>
      )}

      {/* PRAYERS & STOTRAS (ALL 6 VERIFIED PRAYERS) */}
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
                    {p.category && (
                      <div className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>
                        {p.category}
                      </div>
                    )}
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

      {/* Calm Volume Strip (only when Tanpura is ON) */}
      {tanpuraOn && (
        <div className="card-tinted" style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px" }}>
          <Volume2 size={16} color="var(--gold)" />
          <span style={{ fontSize: "0.82rem", fontWeight: 600, whiteSpace: "nowrap" }}>Tanpura Volume</span>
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
        </div>
      )}
    </div>
  );
}
