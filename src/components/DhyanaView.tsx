"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Headphones,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { useAudioProgress, useSanctuary } from "@/context/SanctuaryContext";
import { DHYANA_DATA, useDataReady } from "@/lib/data";
import { formatSeconds } from "@/lib/audio";
import { PrayerItem } from "@/lib/types";
import { DownloadButton } from "./DownloadButton";

const SriChakraAmbient = dynamic(
  () => import("./SriChakraAmbient").then((m) => m.SriChakraAmbient),
  { ssr: false }
);

type DhyanaSection = "hub" | "keshadi" | "lahari" | "prayers" | "audio";
type PrayerFilter = "all" | "morning" | "evening" | "stotra";
type TextDisplayMode = "sanskrit" | "meaning" | "both";

const SPEEDS = [0.75, 0.85, 1, 1.15, 1.25];
const HEART_PRAYER_IDS = new Set(["chanchal-man", "maa-bhagwati-prarthana"]);

function EqWave() {
  return (
    <span className="eq-bars" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function openCreatorAbout() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sld-open-creator"));
  }
}

interface SyncSpan {
  key: string;
  start: number;
  end: number;
}

export function DhyanaView() {
  const {
    lang,
    currentTrack,
    isPlaying,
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
  const { currentTime, duration } = useAudioProgress();

  const dataVer = useDataReady("dhyana");
  const [section, setSection] = useState<DhyanaSection>("hub");
  const [focusedStepId, setFocusedStepId] = useState<number>(1);
  const [activeLahariId, setActiveLahariId] = useState<number>(1);
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>("all");
  const [textMode, setTextMode] = useState<TextDisplayMode>("both");
  const [expandedPrayers, setExpandedPrayers] = useState<Record<string, boolean>>({});

  // Pause auto-scroll for 6 seconds when user manually scrolls
  const manualScrollUntilRef = useRef<number>(0);
  const lastAutoScrollKeyRef = useRef<string | null>(null);
  const pendingSeekRef = useRef<{ kind: "dhyana" | "lahari"; time: number } | null>(null);

  const keshadi = DHYANA_DATA.keshadiPada;
  const lahari = DHYANA_DATA.lalitanandaLahari;
  const audioLibrary = DHYANA_DATA.audioLibrary ?? [];
  const totalAudioTracks = audioLibrary.reduce((sum, col) => sum + col.tracks.length, 0);

  const isKeshadiActive = currentTrack?.kind === "dhyana";
  const isKeshadiPlaying = isKeshadiActive && isPlaying;
  const isLahariActive = currentTrack?.kind === "lahari";
  const isLahariPlaying = isLahariActive && isPlaying;

  // Build paragraph-level timing spans for Keshadi-Pada (3 exact anchor parts: 0–490.0s, 491.2–942.9s, 944.1–1316.2s)
  const keshadiParagraphMap = useMemo(() => {
    const spans: SyncSpan[] = [];
    const byKey = new Map<string, SyncSpan>();

    const distribute = (items: { key: string; weight: number }[], startSec: number, endSec: number) => {
      const totalW = items.reduce((s, x) => s + Math.max(20, x.weight), 0) || 1;
      let cursor = startSec;
      for (let i = 0; i < items.length; i++) {
        const w = Math.max(20, items[i].weight);
        const segDur = ((endSec - startSec) * w) / totalW;
        const end = i === items.length - 1 ? endSec : cursor + segDur;
        const span: SyncSpan = { key: items[i].key, start: cursor, end };
        spans.push(span);
        byKey.set(span.key, span);
        cursor = end;
      }
    };

    const splitStep = (stepId: number) => {
      const step = keshadi.steps.find((s) => s.id === stepId);
      if (!step) return [];
      const paras = step.reflectionHi.split(/\n\n+/).filter((p) => p.trim().length > 0);
      return paras.map((p, idx) => ({
        key: `k-step-${stepId}-p-${idx}`,
        weight: p.trim().length,
      }));
    };

    const part1Items = [
      { key: "k-opening", weight: (keshadi.openingVerse.sanskrit + keshadi.openingVerse.meaningHi).length },
      ...splitStep(1),
      ...splitStep(2),
      ...splitStep(3),
    ];
    const part2Items = [...splitStep(4), ...splitStep(5), ...splitStep(6)];
    const part3Items = [...splitStep(7)];

    distribute(part1Items, 0.0, 490.0);
    distribute(part2Items, 491.2, 942.9);
    distribute(part3Items, 944.1, 1316.2);

    return { spans, byKey };
  }, [keshadi, dataVer]);

  // Build dialogue-level timing spans for Sri Lalitananda Lahari (1188s proportional by Hindi char length)
  const lahariDialogueMap = useMemo(() => {
    const totalDur = 1188;
    const weights = lahari.dialogues.map((d) => Math.max(40, (d.titleHi + d.textHi).length));
    const totalW = weights.reduce((s, w) => s + w, 0) || 1;
    const spans: SyncSpan[] = [];
    const byId = new Map<number, SyncSpan>();
    let cursor = 0;
    lahari.dialogues.forEach((d, idx) => {
      const segDur = (totalDur * weights[idx]) / totalW;
      const end = idx === lahari.dialogues.length - 1 ? totalDur : cursor + segDur;
      const span: SyncSpan = { key: `lahari-dialogue-${d.id}`, start: cursor, end };
      spans.push(span);
      byId.set(d.id, span);
      cursor = end;
    });
    return { spans, byId };
  }, [lahari, dataVer]);

  // Active synced paragraph key for Keshadi-Pada
  const activeKeshadiParaKey = useMemo(() => {
    if (!isKeshadiActive) return null;
    const totalExpected = 1316.2;
    const scale = duration > 60 ? totalExpected / duration : 1;
    const t = currentTime * scale;
    for (const sp of keshadiParagraphMap.spans) {
      if (t >= sp.start && t <= sp.end) return sp.key;
    }
    return keshadiParagraphMap.spans[keshadiParagraphMap.spans.length - 1]?.key ?? null;
  }, [isKeshadiActive, currentTime, duration, keshadiParagraphMap]);

  // Active synced dialogue ID for Sri Lalitananda Lahari
  const activeSyncedLahariId = useMemo(() => {
    if (!isLahariActive) return null;
    const totalExpected = 1188;
    const scale = duration > 60 ? totalExpected / duration : 1;
    const t = currentTime * scale;
    for (let i = 0; i < lahari.dialogues.length; i++) {
      const d = lahari.dialogues[i];
      const sp = lahariDialogueMap.byId.get(d.id);
      if (sp && t >= sp.start && t <= sp.end) return d.id;
    }
    return lahari.dialogues[lahari.dialogues.length - 1]?.id ?? null;
  }, [isLahariActive, currentTime, duration, lahari.dialogues, lahariDialogueMap]);

  // Active step ID for Keshadi-Pada highlight
  const activeStepId = useMemo(() => {
    if (activeKeshadiParaKey?.startsWith("k-step-")) {
      const m = activeKeshadiParaKey.match(/^k-step-(\d+)-/);
      if (m) return Number(m[1]);
    }
    return focusedStepId;
  }, [activeKeshadiParaKey, focusedStepId]);

  // Detect manual user scroll to pause auto-scroll for 6 seconds
  useEffect(() => {
    const onUserScrollIntent = () => {
      manualScrollUntilRef.current = Date.now() + 6000;
    };
    window.addEventListener("wheel", onUserScrollIntent, { passive: true });
    window.addEventListener("touchmove", onUserScrollIntent, { passive: true });
    return () => {
      window.removeEventListener("wheel", onUserScrollIntent);
      window.removeEventListener("touchmove", onUserScrollIntent);
    };
  }, []);

  // Gentle auto-scroll to active paragraph/dialogue while playing
  useEffect(() => {
    const targetId =
      section === "keshadi" && isKeshadiPlaying && activeKeshadiParaKey
        ? activeKeshadiParaKey
        : section === "lahari" && isLahariPlaying && activeSyncedLahariId
        ? `lahari-dialogue-${activeSyncedLahariId}`
        : null;

    if (!targetId || targetId === lastAutoScrollKeyRef.current) return;
    lastAutoScrollKeyRef.current = targetId;

    if (Date.now() < manualScrollUntilRef.current) return;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [section, isKeshadiPlaying, activeKeshadiParaKey, isLahariPlaying, activeSyncedLahariId]);

  // Execute pending tap-to-seek once audio loads
  useEffect(() => {
    const pending = pendingSeekRef.current;
    if (!pending) return;
    if (
      (pending.kind === "dhyana" && isKeshadiActive && duration > 30) ||
      (pending.kind === "lahari" && isLahariActive && duration > 30)
    ) {
      seekTo(pending.time);
      pendingSeekRef.current = null;
    }
  }, [isKeshadiActive, isLahariActive, duration, seekTo]);

  const handleTapSeekKeshadi = (spanKey: string) => {
    const sp = keshadiParagraphMap.byKey.get(spanKey);
    if (!sp) return;
    const totalExpected = 1316.2;
    const targetSec = duration > 60 ? (sp.start / totalExpected) * duration : sp.start;
    if (isKeshadiActive) {
      seekTo(targetSec);
      if (!isPlaying) togglePlayPause();
    } else {
      pendingSeekRef.current = { kind: "dhyana", time: sp.start };
      playDhyanaAudio("keshadi");
    }
  };

  const handleTapSeekLahari = (dialogueId: number) => {
    setActiveLahariId(dialogueId);
    const sp = lahariDialogueMap.byId.get(dialogueId);
    if (!sp) return;
    const totalExpected = 1188;
    const targetSec = duration > 60 ? (sp.start / totalExpected) * duration : sp.start;
    if (isLahariActive) {
      seekTo(targetSec);
      if (!isPlaying) togglePlayPause();
    } else {
      pendingSeekRef.current = { kind: "lahari", time: sp.start };
      playDhyanaAudio("lahari");
    }
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackRate);
    setPlaybackRate(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Prayer counts
  const morningCount = DHYANA_DATA.prayers.filter((p) => p.category === "morning").length;
  const eveningCount = DHYANA_DATA.prayers.filter((p) => p.category === "evening").length;
  const stotraCount = DHYANA_DATA.prayers.filter((p) => (p.category || "stotra") === "stotra").length;

  const visiblePrayers =
    prayerFilter === "all"
      ? DHYANA_DATA.prayers
      : DHYANA_DATA.prayers.filter((p) => (p.category || "stotra") === prayerFilter);

  const togglePrayerExpanded = (id: string) => {
    setExpandedPrayers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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

  const renderPrayerCard = (p: PrayerItem, globalIdx: number) => {
    const hasRealAudio = Boolean(p.audioHi && p.audioHi.trim());
    const isSanskritPrayer = Boolean(p.iast && p.iast.trim());
    const pActive = currentTrack?.id === `prayer-${p.id}-${lang}` && isPlaying;
    const isExpanded = Boolean(expandedPrayers[p.id]);
    const showSanskrit = isSanskritPrayer && (textMode === "sanskrit" || textMode === "both");
    const showMeaning = !isSanskritPrayer || textMode === "meaning" || textMode === "both";
    const numLabel = String(globalIdx + 1).padStart(2, "0");
    const authorText = lang === "hi" ? p.authorHi || "" : p.authorEn || "";
    const isHardikCredit = /Hardik Patel|हार्दिक पटेल/i.test(authorText);

    return (
      <div
        key={p.id}
        className="card"
        style={{
          padding: 0,
          overflow: "hidden",
          borderColor: pActive ? "#D97706" : isExpanded ? "var(--gold)" : undefined,
          background: pActive ? "#FEF6E4" : undefined,
        }}
      >
        {/* Collapsible Card Header */}
        <div
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          onClick={() => togglePrayerExpanded(p.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              togglePrayerExpanded(p.id);
            }
          }}
          style={{
            padding: "16px 18px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flex: 1, minWidth: 210 }}>
            <span
              className="font-mono-label"
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: pActive ? "#9F1239" : "#FBF3E4",
                color: pActive ? "#FFFFFF" : "#8B5E1A",
                border: pActive ? "1px solid #9F1239" : "1px solid #E8DCC8",
                fontSize: "0.76rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              {pActive ? <EqWave /> : numLabel}
            </span>

            <div style={{ flex: 1, minWidth: 0 }}>
              <h3
                className="font-sacred"
                style={{
                  fontSize: "1.12rem",
                  fontWeight: 700,
                  margin: "0 0 3px",
                  color: pActive ? "#2A1810" : "var(--ink)",
                  lineHeight: 1.38,
                }}
              >
                {lang === "hi" ? p.titleHi : p.titleEn}
              </h3>

              {authorText && (
                <div
                  className={lang === "hi" ? "font-dev" : ""}
                  style={{ fontSize: "0.76rem", color: pActive ? "#7C2D12" : "var(--mute)", lineHeight: 1.4 }}
                >
                  {isHardikCredit ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCreatorAbout();
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        color: "var(--crimson-deep)",
                        fontWeight: 600,
                        cursor: "pointer",
                        textDecoration: "underline",
                        textUnderlineOffset: 2,
                        fontSize: "inherit",
                        textAlign: "left",
                      }}
                    >
                      {authorText}
                    </button>
                  ) : (
                    authorText
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right controls: Play + Audio Download + Read/Collapse pill */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            {hasRealAudio && (
              <>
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
                  style={{ padding: "7px 12px", fontSize: "0.78rem" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (pActive) togglePlayPause();
                    else playDhyanaAudio(p.id);
                  }}
                  aria-label={pActive ? `Pause ${p.titleEn}` : `Play ${p.titleEn}`}
                >
                  {pActive ? <Pause size={13} /> : <Play size={12} fill="currentColor" />}
                  {pActive ? "Pause" : "Play"}
                </button>
              </>
            )}

            <span
              className="btn-secondary"
              style={{
                padding: "6px 11px",
                fontSize: "0.76rem",
                pointerEvents: "none",
                gap: 4,
              }}
            >
              {isExpanded
                ? lang === "hi"
                  ? "बंद करें"
                  : "Collapse"
                : lang === "hi"
                ? "पढ़ें"
                : "Read"}
              {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </span>
          </div>
        </div>

        {/* Expanded Prayer Body */}
        {isExpanded && (
          <div
            style={{
              padding: "0 18px 18px",
              borderTop: "1px solid var(--hair)",
              paddingTop: 16,
            }}
          >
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
        )}
      </div>
    );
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
                  ? "सिर से चरणों तक 7 शांत चरण—किसी भी अनुच्छेद पर टैप करके सीधे वहीं से सुनें।"
                  : "7 crown-to-feet meditation steps—tap any paragraph to listen from that point."
                : section === "lahari"
                ? lang === "hi"
                  ? "माँ ललिता से 24 आत्मीय संवाद—किसी भी संवाद पर टैप करके सुनें।"
                  : "24 intimate heart-to-heart dialogues—tap any dialogue to listen."
                : section === "prayers"
                ? lang === "hi"
                  ? "अपनी पसंद से संस्कृत, सरल अर्थ या दोनों एक साथ पढ़ें।"
                  : "Read Sanskrit, clear meaning, or both together."
                : lang === "hi"
                ? `माँ ललिता के सभी ${totalAudioTracks} पावन स्तोत्र ऑडियो — किसी भी पाठ पर टैप करके सुनें।`
                : `${totalAudioTracks} sacred Maa Lalita stotra audio recitations — tap any track to listen.`}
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

      {/* HUB VIEW: CLEAN 2x2 CARD GRID WITH NUMBERED BADGES (01–04) */}
      {section === "hub" && (
        <section
          aria-label="Choose Dhyana Section"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {/* 01: Keshadi-Pada Dhyana */}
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
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,14,10,0.14), rgba(20,14,10,0.78))" }} />
              <span
                className="font-mono-label"
                style={{
                  position: "absolute",
                  top: 12,
                  left: 14,
                  fontSize: "0.7rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(22,14,10,0.78)",
                  color: "#F5D37A",
                  border: "1px solid rgba(245,211,122,0.45)",
                  fontWeight: 700,
                }}
              >
                01
              </span>
              <span
                className="font-mono-label"
                style={{
                  position: "absolute",
                  left: 14,
                  bottom: 12,
                  fontSize: "0.68rem",
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: "rgba(254,243,199,0.95)",
                  color: "#9A3412",
                  fontWeight: 700,
                }}
              >
                {lang === "hi" ? `7 चरण · ${keshadi.duration}` : `7 Steps · ${keshadi.duration}`}
              </span>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <h2 className="font-sacred" style={{ fontSize: "1.18rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi"
                  ? "सिर से चरणों तक रूप-ध्यान (केशादि-पाद)"
                  : "Crown-to-Feet Form Meditation (Keshadi-Pada)"}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: "0 0 12px", lineHeight: 1.5 }}>
                {lang === "hi"
                  ? "माँ ललिता के सौम्य रूप का 7 शांत चरणों में ध्यान व प्रातः ऑडियो।"
                  : "7 calm crown-to-feet meditation steps with guided Hindi audio."}
              </p>
              <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
                {lang === "hi" ? "ध्यान खोलें" : "Open Dhyana"} <ArrowRight size={14} />
              </span>
            </div>
          </button>

          {/* 02: Sri Lalitananda Lahari */}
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
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,14,10,0.14), rgba(20,14,10,0.82))" }} />
              <span
                className="font-mono-label"
                style={{
                  position: "absolute",
                  top: 12,
                  left: 14,
                  fontSize: "0.7rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(22,14,10,0.78)",
                  color: "#F5D37A",
                  border: "1px solid rgba(245,211,122,0.45)",
                  fontWeight: 700,
                }}
              >
                02
              </span>
              <span
                className="font-mono-label"
                style={{
                  position: "absolute",
                  left: 14,
                  bottom: 12,
                  fontSize: "0.68rem",
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.16)",
                  color: "#F5D37A",
                  border: "1px solid rgba(245,211,122,0.45)",
                  fontWeight: 700,
                }}
              >
                {lang === "hi" ? `24 संवाद · ${lahari.duration || "19:48"}` : `24 Dialogues · ${lahari.duration || "19:48"}`}
              </span>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <h2 className="font-sacred" style={{ fontSize: "1.18rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi"
                  ? "माँ से सीधा हृदय-संवाद (श्रीललितानन्दलहरी)"
                  : "Heart-to-Heart Dialogues (Sri Lalitananda Lahari)"}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: "0 0 12px", lineHeight: 1.5 }}>
                {lang === "hi"
                  ? "सरल हिंदी में माँ से 24 आत्मीय संवाद और सम्पूर्ण ऑडियो पाठ।"
                  : "24 intimate heart dialogues in simple Hindi with full audio."}
              </p>
              <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
                {lang === "hi" ? "संवाद पढ़ें व सुनें" : "Read & Listen"} <ArrowRight size={14} />
              </span>
            </div>
          </button>

          {/* 03: Prayers & Stotras (11) */}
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
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <div className="path-num">
                    <BookOpen size={18} />
                  </div>
                  <span className="font-mono-label" style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--gold)" }}>
                    03
                  </span>
                </div>
                <span
                  className="font-mono-label"
                  style={{
                    fontSize: "0.68rem",
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: "#FEF3C7",
                    color: "#9A3412",
                    fontWeight: 700,
                  }}
                >
                  {lang === "hi" ? `${DHYANA_DATA.prayers.length} पाठ` : `${DHYANA_DATA.prayers.length} Prayers`}
                </span>
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.18rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi" ? "दैनिक प्रार्थनाएँ और स्तोत्र" : "Daily Prayers & Hymns"}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0, lineHeight: 1.5 }}>
                {lang === "hi"
                  ? "हृदय-प्रार्थनाएँ और आदि शंकराचार्य विरचित 9 पावन स्तोत्र।"
                  : "Daily heart prayers & 9 sacred stotras by Adi Shankaracharya."}
              </p>
            </div>
            <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
              {lang === "hi" ? "प्रार्थनाएँ खोलें" : "Open Prayers"} <ArrowRight size={14} />
            </span>
          </button>

          {/* 04: Sacred Stotra Audio Library (15 MP3s) */}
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
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <div className="path-num">
                    <Headphones size={18} />
                  </div>
                  <span className="font-mono-label" style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--gold)" }}>
                    04
                  </span>
                </div>
                <span
                  className="font-mono-label"
                  style={{
                    fontSize: "0.68rem",
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: "#FEF3C7",
                    color: "#9A3412",
                    fontWeight: 700,
                  }}
                >
                  {lang === "hi" ? `${totalAudioTracks} स्तोत्र` : `${totalAudioTracks} Stotras`}
                </span>
              </div>
              <h2 className="font-sacred" style={{ fontSize: "1.18rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.35 }}>
                {lang === "hi" ? "स्तोत्र ऑडियो लाइब्रेरी" : "Stotra Audio Library"}
              </h2>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0, lineHeight: 1.5 }}>
                {lang === "hi"
                  ? "6 संस्कृत स्तोत्र पाठ, माँ ललिता स्तोत्र संग्रह (5) और मानस पूजा (4)।"
                  : "6 Sanskrit Stotras, Lalita Stotra Sangrah (5), and Manasa Puja (4)."}
              </p>
            </div>
            <span className="btn-ghost" style={{ padding: 0, fontSize: "0.82rem" }}>
              {lang === "hi" ? "ऑडियो लाइब्रेरी खोलें" : "Open Audio Library"} <ArrowRight size={14} />
            </span>
          </button>
        </section>
      )}

      {/* VIEW 1: KESHADI-PADA — CONTINUOUS FLOWING MANUSCRIPT WITH PARAGRAPH AUDIO SYNC */}
      {section === "keshadi" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-label="Keshadi-Pada Flowing Reader">
          <div style={{ position: "relative", borderRadius: 22, overflow: "hidden", border: "1px solid var(--hair-strong)", boxShadow: "var(--shadow-soft)" }}>
            <img
              src={keshadi.image}
              alt="Minimalist brass oil lamp beside red hibiscus petals"
              style={{ width: "100%", height: 155, objectFit: "cover", display: "block" }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,18,12,0.10) 0%, rgba(24,18,12,0.80) 100%)" }} />
            <div aria-hidden="true" style={{ position: "absolute", right: -20, top: -20, width: 170, pointerEvents: "none" }}>
              <SriChakraAmbient mode="ambient" opacity={0.14} style={{ width: "100%", height: "auto" }} />
            </div>
            <div style={{ position: "absolute", left: 20, right: 20, bottom: 14 }}>
              <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "#F7D28B", letterSpacing: "0.06em", marginBottom: 4 }}>
                {lang === "hi"
                  ? `${keshadi.steps.length} चरण · ${keshadi.duration} हिंदी ध्यान पाठ`
                  : `${keshadi.steps.length} STEPS · ${keshadi.duration} HINDI AUDIO GUIDE`}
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

          {/* Concise, Dignified Source & Authorship Note with Clickable Portrait */}
          <div
            style={{
              padding: "12px 15px",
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
              <div className="font-mono-label" style={{ fontSize: "0.64rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 3 }}>
                {lang === "hi" ? "स्रोत एवं परिचय" : "SOURCE & AUTHORSHIP"}
              </div>
              <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.81rem", lineHeight: 1.6, color: "var(--ink-2)", margin: 0 }}>
                {lang === "hi"
                  ? "श्रीललिता सहस्रनाम के केशादि-पाद वर्णन से प्रेरित होकर मैंने यह ध्यान सरल, बोलचाल की हिंदी में लिखा है—ताकि पाठ शुरू करने से पहले माँ का शांत ध्यान हो सके।"
                  : "Inspired by the Keshadi-Pada verses of Sri Lalita Sahasranama, I wrote this meditation in simple, everyday Hindi—to gently visualize Mother before daily recitation."}{" "}
                <button
                  type="button"
                  onClick={openCreatorAbout}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "var(--crimson-deep)",
                    fontWeight: 700,
                    cursor: "pointer",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                    fontSize: "inherit",
                    whiteSpace: "nowrap",
                  }}
                >
                  — By Hardik Patel
                </button>
              </p>
            </div>
            <button
              type="button"
              onClick={openCreatorAbout}
              aria-label="About Hardik Patel"
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer", flexShrink: 0, borderRadius: 12 }}
            >
              <img
                src="/images/hardik-patel.jpg"
                alt="Hardik Patel"
                width={52}
                height={52}
                loading="lazy"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  objectFit: "cover",
                  objectPosition: "center top",
                  border: "1.5px solid var(--gold)",
                  display: "block",
                }}
              />
            </button>
          </div>

          {/* Opening Heart Invocation (Tap-to-Seek Enabled) */}
          <div
            id="k-opening"
            className={`shloka-panel sync-para ${activeKeshadiParaKey === "k-opening" ? "is-synced" : ""}`}
            onClick={() => handleTapSeekKeshadi("k-opening")}
            style={{ scrollMarginTop: 120 }}
          >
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

          {/* All 7 Steps Flowing Continuously with Deepa Illumination Sync + Tap-to-Seek */}
          <div className={isKeshadiActive ? "has-deepa-sync" : ""} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {keshadi.steps.map((step, index) => {
              const isReading = activeStepId === step.id;
              const hiParas = step.reflectionHi.split(/\n\n+/).filter((p) => p.trim().length > 0);
              const enParas = step.reflectionEn.split(/\n\n+/).filter((p) => p.trim().length > 0);
              const displayParas = lang === "hi" ? hiParas : enParas;

              return (
                <article
                  key={step.id}
                  id={`dhyana-step-${step.id}`}
                  className={`flowing-verse-block ${isReading ? "is-reading" : ""}`}
                  onClick={() => setFocusedStepId(step.id)}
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

                  <h3 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, color: "var(--ink)", margin: "0 0 10px", lineHeight: 1.4 }}>
                    {lang === "hi" ? step.labelHi : step.labelEn}
                  </h3>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {displayParas.map((para, pIdx) => {
                      const mappedIdx = Math.min(pIdx, hiParas.length - 1);
                      const paraKey = `k-step-${step.id}-p-${mappedIdx}`;
                      const isSynced = activeKeshadiParaKey === paraKey;
                      return (
                        <p
                          key={paraKey + "-" + pIdx}
                          id={paraKey}
                          className={`scaled-sacred sync-para deepa-para ${isSynced ? "is-synced deepa-active" : ""} ${lang === "hi" ? "font-dev" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedStepId(step.id);
                            handleTapSeekKeshadi(paraKey);
                          }}
                          style={{
                            whiteSpace: "pre-line",
                            fontSize: "calc(1.04rem * var(--font-scale))",
                            lineHeight: 1.88,
                            color: "var(--ink-2)",
                            margin: 0,
                            scrollMarginTop: 120,
                          }}
                        >
                          {para}
                        </p>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* VIEW 2: SRI LALITANANDA LAHARI — ALL 24 DIALOGUES + AUDIO SYNC + CLICKABLE AUTHORSHIP */}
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
                  ? `सभी ${lahari.dialogues.length} हृदय-संवाद · ${lahari.duration || "19:48"} हिंदी ऑडियो`
                  : `ALL ${lahari.dialogues.length} HEART-TO-HEART DIALOGUES · ${lahari.duration || "19:48"} AUDIO`}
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

            {/* Concise Authorship & Inspiration Note with Clickable Portrait */}
            <div
              style={{
                padding: "12px 15px",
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
                <div className="font-mono-label" style={{ fontSize: "0.64rem", color: "#DFBC4A", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 3 }}>
                  {lang === "hi" ? "स्रोत एवं प्रेरणा" : "SOURCE & INSPIRATION"}
                </div>
                <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.81rem", lineHeight: 1.62, color: "#ECE4DA", margin: 0 }}>
                  {lang === "hi"
                    ? "जगद्गुरु आदि शंकराचार्य की ‘शिवानन्दलहरी’ से प्रेरित होकर मैंने माँ ललिता के लिए ये 24 हृदय-संवाद सरल, बोलचाल की हिंदी में लिखे हैं।"
                    : "Inspired by Jagadguru Adi Shankaracharya’s Shivananda Lahari, I wrote these 24 heartfelt dialogues with Maa Lalita in simple, everyday Hindi."}{" "}
                  <button
                    type="button"
                    onClick={openCreatorAbout}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#F5D77A",
                      fontWeight: 700,
                      cursor: "pointer",
                      textDecoration: "underline",
                      textUnderlineOffset: 3,
                      fontSize: "inherit",
                      whiteSpace: "nowrap",
                    }}
                  >
                    — By Hardik Patel
                  </button>
                </p>
              </div>
              <button
                type="button"
                onClick={openCreatorAbout}
                aria-label="About Hardik Patel"
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", flexShrink: 0, borderRadius: 12 }}
              >
                <img
                  src="/images/hardik-patel.jpg"
                  alt="Hardik Patel"
                  width={52}
                  height={52}
                  loading="lazy"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    objectFit: "cover",
                    objectPosition: "center top",
                    border: "1.5px solid var(--gold)",
                    display: "block",
                  }}
                />
              </button>
            </div>

            {/* Clean Dialogue Jump Strip */}
            <div style={{ fontSize: "0.76rem", color: "#C8BEB3", fontWeight: 600, marginBottom: 8 }}>
              {lang === "hi" ? "सीधे संवाद पर जाएँ (1–24) · टैप करके सुनें:" : "Jump to dialogue (1–24) · tap any dialogue to seek:"}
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
                const isSelected = (activeSyncedLahariId ?? activeLahariId) === d.id;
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

            <div className={isLahariActive ? "has-deepa-sync" : ""} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {lahari.dialogues.map((d) => {
                const isSynced = activeSyncedLahariId === d.id;
                const isFocused = (activeSyncedLahariId ?? activeLahariId) === d.id;
                return (
                  <article
                    key={d.id}
                    id={`lahari-dialogue-${d.id}`}
                    className={`deepa-para ${isSynced ? "deepa-active" : ""}`}
                    onClick={() => handleTapSeekLahari(d.id)}
                    style={{
                      padding: "16px 18px",
                      borderRadius: 16,
                      background: isSynced
                        ? "radial-gradient(ellipse at 0% 50%, rgba(255, 168, 52, 0.22), rgba(245, 198, 92, 0.08) 65%, rgba(255,255,255,0.03) 100%)"
                        : isFocused
                        ? "rgba(223,188,74,0.08)"
                        : "rgba(255,255,255,0.04)",
                      border: isSynced
                        ? "1px solid rgba(245, 211, 122, 0.58)"
                        : isFocused
                        ? "1px solid rgba(223,188,74,0.34)"
                        : "1px solid rgba(255,255,255,0.09)",
                      borderLeft: isSynced ? "4px solid #F59E0B" : "3px solid #DFBC4A",
                      scrollMarginTop: 120,
                      cursor: "pointer",
                    }}
                  >
                    <div className="font-mono-label" style={{ fontSize: "0.68rem", color: isSynced ? "#F5D37A" : "#B8ADA1", marginBottom: 4 }}>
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
                );
              })}
            </div>

            <div className="font-sacred" style={{ textAlign: "center", color: "#DFBC4A", fontSize: "0.96rem", marginTop: 22, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
              ॥ श्रीमातृचरणारविन्दार्पणमस्तु • श्रीललिता महात्रिपुरसुन्दर्यै नमः ॥
            </div>
          </div>
        </section>
      )}

      {/* VIEW 3: PRAYERS & STOTRAS — COLLAPSIBLE ACCORDION CARDS (01–11) WITH GROUP HEADERS & AUTHOR CREDITS */}
      {section === "prayers" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-label="Devotional Prayers and Stotras">
          {/* Single Clean Unified Control Panel */}
          <div className="card-flat" style={{ padding: "14px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Row 1: Category Filter with Exact Counts */}
            <div className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto" }}>
              {(
                [
                  { id: "all", hi: `सभी (${DHYANA_DATA.prayers.length})`, en: `All (${DHYANA_DATA.prayers.length})` },
                  { id: "morning", hi: `प्रातः (${morningCount})`, en: `Morning (${morningCount})` },
                  { id: "evening", hi: `संध्या (${eveningCount})`, en: `Evening (${eveningCount})` },
                  { id: "stotra", hi: `स्तोत्र (${stotraCount})`, en: `Stotras (${stotraCount})` },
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

          {/* Grouped under 2 clean section headers when All (11) is active */}
          {prayerFilter === "all" ? (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="font-mono-label" style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--crimson-deep)", letterSpacing: "0.05em", paddingLeft: 4 }}>
                  {lang === "hi" ? "दैनिक हृदय-प्रार्थनाएँ (2)" : "DAILY HEART PRAYERS (2)"}
                </div>
                {DHYANA_DATA.prayers
                  .filter((p) => HEART_PRAYER_IDS.has(p.id))
                  .map((p) => renderPrayerCard(p, DHYANA_DATA.prayers.findIndex((x) => x.id === p.id)))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
                <div className="font-mono-label" style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--crimson-deep)", letterSpacing: "0.05em", paddingLeft: 4 }}>
                  {lang === "hi"
                    ? "जगद्गुरु आदि शंकराचार्य स्तोत्र संग्रह (9)"
                    : "ADI SHANKARACHARYA STOTRAS (9)"}
                </div>
                {DHYANA_DATA.prayers
                  .filter((p) => !HEART_PRAYER_IDS.has(p.id))
                  .map((p) => renderPrayerCard(p, DHYANA_DATA.prayers.findIndex((x) => x.id === p.id)))}
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {visiblePrayers.map((p) =>
                renderPrayerCard(p, DHYANA_DATA.prayers.findIndex((x) => x.id === p.id))
              )}
            </div>
          )}
        </section>
      )}

      {/* VIEW 4: SACRED AUDIO LIBRARY — 15 MAA LALITA STOTRA MP3s WITH SACRED PALETTE & CLEAR ACTIVE STATE */}
      {section === "audio" && (
        <section style={{ display: "flex", flexDirection: "column", gap: 18 }} aria-label="Sacred Stotra Audio Library">
          {audioLibrary.map((col) => (
            <div key={col.id} className="audio-lib-card">
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
                <div
                  className="path-num"
                  style={{
                    width: 40,
                    height: 40,
                    background: "#FEF3C7",
                    color: "#9A3412",
                    border: "1px solid #F3D9A4",
                  }}
                >
                  <Music size={18} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                    <h2 className="font-sacred" style={{ fontSize: "1.22rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                      {lang === "hi" ? col.titleHi : col.titleEn}
                    </h2>
                    <span
                      className="font-mono-label"
                      style={{
                        fontSize: "0.64rem",
                        padding: "3px 9px",
                        borderRadius: 999,
                        background: "#FEF3C7",
                        color: "#9A3412",
                        fontWeight: 700,
                      }}
                    >
                      {col.id === "sanskrit-stotras"
                        ? lang === "hi"
                          ? "संस्कृत उच्चारण"
                          : "Sanskrit Recitation"
                        : lang === "hi"
                        ? "हिंदी अर्थ पाठ"
                        : "Hindi Audio"}
                    </span>
                  </div>
                  <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0 }}>
                    {lang === "hi" ? col.subtitleHi : col.subtitleEn}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {col.tracks.map((tr, idx) => {
                  const isThis = currentTrack?.id === tr.id;
                  const isRowPlaying = isThis && isPlaying;
                  const trackSubtitle =
                    col.id === "sanskrit-stotras"
                      ? lang === "hi"
                        ? "संस्कृत पाठ"
                        : "Sanskrit Recitation"
                      : lang === "hi"
                      ? "हिंदी भावार्थ"
                      : "Hindi Explanation";

                  const handlePlayTrack = () => {
                    if (isRowPlaying) {
                      togglePlayPause();
                    } else {
                      playCustomTrack({
                        id: tr.id,
                        kind: "prayer",
                        title: lang === "hi" ? tr.titleHi : tr.titleEn,
                        subtitle: trackSubtitle,
                        src: tr.src,
                      });
                    }
                  };

                  return (
                    <div
                      key={tr.id}
                      role="button"
                      tabIndex={0}
                      className={`audio-lib-row ${isRowPlaying ? "is-playing-track" : ""}`}
                      onClick={handlePlayTrack}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handlePlayTrack();
                        }
                      }}
                    >
                      <div className="audio-lib-num font-mono-label">
                        {isRowPlaying ? <EqWave /> : idx + 1}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="font-sacred" style={{ fontSize: "1.02rem", color: "var(--ink)", lineHeight: 1.4, fontWeight: isRowPlaying ? 700 : 600 }}>
                          {lang === "hi" ? tr.titleHi : tr.titleEn}
                        </div>
                        <div className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--mute)" }}>
                          {trackSubtitle}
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
                        <span
                          className="icon-btn"
                          style={{
                            width: 34,
                            height: 34,
                            flexShrink: 0,
                            background: isRowPlaying ? "#9F1239" : undefined,
                            color: isRowPlaying ? "#FFFFFF" : undefined,
                            borderColor: isRowPlaying ? "#9F1239" : undefined,
                          }}
                        >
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
