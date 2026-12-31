"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Clock,
  Headphones,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  Video,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, TOTAL_VIDEO_COUNT_HINT, getNameById, isFullNamesLoaded, useDataReady } from "@/lib/data";
import { isVideoAvailableForName } from "@/lib/audio";
import { OptionalSyncCard } from "./OptionalSyncCard";

const SriChakraAmbient = dynamic(
  () => import("./SriChakraAmbient").then((m) => m.SriChakraAmbient),
  { ssr: false }
);

const GoldenEmbersCanvas = dynamic(
  () => import("./GoldenEmbersCanvas").then((m) => m.GoldenEmbersCanvas),
  { ssr: false }
);

const NavavaranaExplorer = dynamic(
  () => import("./NavavaranaExplorer").then((m) => m.NavavaranaExplorer),
  { ssr: false }
);

export function HomeView() {
  const {
    lang,
    theme,
    lastReadId,
    dailyBatchSize,
    setDailyBatchSize,
    completedIds,
    recentlyPlayed,
    openNameDetail,
    playFromHere,
    playPlaylist,
    playDhyanaAudio,
    currentTrack,
    isPlaying,
    togglePlayPause,
    setActiveTab,
  } = useSanctuary();

  const lastRead = getNameById(lastReadId) ?? NAMES_DATA[0];
  const isContinuePlaying = currentTrack?.nameId === lastRead.id && isPlaying;

  // Daily Mix batch starting from lastReadId (10 or 25 names)
  const dailyMixStart = lastRead.id;
  const dailyMixEnd = Math.min(NAMES_DATA.length, dailyMixStart + dailyBatchSize - 1);
  const dailyMixIds = Array.from(
    { length: dailyMixEnd - dailyMixStart + 1 },
    (_, i) => dailyMixStart + i
  );

  const recentItems = recentlyPlayed
    .map((id) => getNameById(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .slice(0, 8);

  const videoNames = NAMES_DATA.filter((n) => isVideoAvailableForName(n));
  const shownVideoCount = isFullNamesLoaded() ? videoNames.length : TOTAL_VIDEO_COUNT_HINT;

  const DARSHAN_GALLERY = [
    {
      id: 0,
      src: "/images/maa-lalita-darshan.webp",
      bg: "/images/sri-chakra-dawn.webp",
      labelHi: "दर्शन 1",
      labelEn: "Darshan 1",
      alt: "Traditional painting of Maa Lalita Tripurasundari seated on throne with Sri Chakra",
    },
    {
      id: 1,
      src: "/images/maa-lalita-lotus.webp",
      bg: "/images/maa-lalita-lotus.webp",
      labelHi: "दर्शन 2",
      labelEn: "Darshan 2",
      alt: "Tanjore traditional painting of Maa Lalita Mahatripurasundari seated on crimson lotus",
    },
    {
      id: 2,
      src: "/images/sri-chakra-authentic.webp",
      bg: "/images/sri-chakra-dawn.webp",
      labelHi: "श्रीचक्र",
      labelEn: "Sri Chakra",
      alt: "Authentic ancient traditional Sri Chakra painting",
    },
  ];
  const [darshanIdx, setDarshanIdx] = useState(0);
  const [ambientReady, setAmbientReady] = useState(false);
  useDataReady("names", true);
  const heroRef = useRef<HTMLElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const activeDarshan = DARSHAN_GALLERY[darshanIdx] ?? DARSHAN_GALLERY[0];

  // Mount decorative Sri Chakra & Golden Embers strictly AFTER window load + idle (zero LCP competition on Slow 4G)
  useEffect(() => {
    let cancelled = false;
    let idleId: number | null = null;
    let timerId: number | null = null;
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;

    const scheduleIdle = () => {
      if (cancelled) return;
      if (ric) {
        idleId = ric(() => {
          if (!cancelled) setAmbientReady(true);
        }, { timeout: 1200 });
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) setAmbientReady(true);
        }, 300);
      }
    };

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleIdle);
      if (idleId !== null) cic?.(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  // Subtle +/- 6px GPU-composited 2.5D parallax on Hero artwork (pointer on desktop, gentle scroll on mobile)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const heroEl = heroRef.current;
    const frameEl = parallaxRef.current;
    if (!heroEl || !frameEl) return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (isFinePointer) {
      const onPointerMove = (e: PointerEvent) => {
        const rect = heroEl.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
        const tx = Math.max(-6, Math.min(6, nx * 6));
        const ty = Math.max(-6, Math.min(6, ny * 6));
        frameEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      };
      const onPointerLeave = () => {
        frameEl.style.transform = "translate3d(0px, 0px, 0)";
      };
      heroEl.addEventListener("pointermove", onPointerMove, { passive: true });
      heroEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
      return () => {
        heroEl.removeEventListener("pointermove", onPointerMove);
        heroEl.removeEventListener("pointerleave", onPointerLeave);
      };
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = Math.min(260, Math.max(0, window.scrollY));
        const ty = (y / 260) * 6;
        frameEl.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Instant First-Glance Trust Strip for Instagram / New Visitors */}
      <div
        role="note"
        aria-label={lang === "hi" ? "100% निःशुल्क, बिना लॉगिन, कोई विज्ञापन नहीं" : "100% Free, No Login Required, Zero Ads"}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "9px 14px",
          borderRadius: 14,
          background: "linear-gradient(90deg, #881337 0%, #9F1239 50%, #7F1D1D 100%)",
          border: "1px solid rgba(245, 211, 122, 0.55)",
          boxShadow: "0 6px 18px -10px rgba(159, 18, 57, 0.45)",
          color: "#FFF8E7",
          textAlign: "center",
        }}
      >
        <ShieldCheck size={15} color="#FDE047" style={{ flexShrink: 0 }} />
        <span
          className={lang === "hi" ? "font-dev" : ""}
          style={{
            fontSize: "0.8rem",
            fontWeight: 700,
            letterSpacing: "0.02em",
            lineHeight: 1.4,
          }}
        >
          {lang === "hi"
            ? "100% निःशुल्क · बिना लॉगिन · कोई विज्ञापन नहीं"
            : "100% Free Forever · No Login Needed · Zero Ads"}
        </span>
      </div>

      {/* Spacious Sanctuary Hero with Interactive 3-Darshan Gallery */}
      <section ref={heroRef} className="hero-card" aria-label="Welcome to Sri Lalita Darshan">
        <img
          src={activeDarshan.bg}
          alt=""
          aria-hidden="true"
        />
        <div className="hero-scrim" />
        {/* Idle-mounted Authentic Sri Chakra Ambient + Golden Diya Embers (Zero render-blocking!) */}
        {ambientReady && (
          <>
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                pointerEvents: "none",
                zIndex: 1,
              }}
            >
              <SriChakraAmbient
                mode="ambient"
                opacity={theme === "dark" ? 0.14 : 0.085}
                drawOncePerSession
                style={{ width: "min(92%, 440px)", height: "auto" }}
              />
            </div>
            <GoldenEmbersCanvas style={{ zIndex: 1 }} />
          </>
        )}
        <div className="hero-body" style={{ position: "relative", zIndex: 2 }}>
          <div className="hero-copy">
            <div
              className="font-mono-label"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.7rem",
                letterSpacing: "0.08em",
                color: "var(--crimson-deep)",
                background: "var(--crimson-soft)",
                padding: "4px 11px",
                borderRadius: 999,
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              {lang === "hi"
                ? "श्रीललिता महात्रिपुरसुन्दरी · निस्वार्थ सेवा"
                : "SRI LALITA MAHATRIPURASUNDARI · OPEN SEVA"}
            </div>
            <h1
              className="font-sacred"
              style={{
                fontSize: "clamp(1.85rem, 4.8vw, 2.55rem)",
                fontWeight: 700,
                lineHeight: 1.24,
                margin: "0 0 10px",
                color: "var(--ink)",
              }}
            >
              {lang === "hi" ? "ॐ श्रीमात्रे नमः" : "Quiet Grace, One Name at a Time"}
            </h1>
            <p
              className={lang === "hi" ? "font-dev" : ""}
              style={{
                fontSize: "0.94rem",
                lineHeight: 1.66,
                color: "var(--ink-2)",
                margin: "0 0 20px",
              }}
            >
              {lang === "hi"
                ? "माँ ललिता सहस्रनाम के सभी 1,000 पावन नाम, सरल हिंदी अर्थ, हिंदी ऑडियो-वीडियो, केशादि-पाद ध्यान और 24 लहरी संवाद—एक शांत स्थान पर।"
                : "All 1,000 verified names of Sri Lalita Sahasranama with clear meanings, Hindi audio & Dhyana videos, Keshadi-Pada Dhyana, and 24 Lahari dialogues."}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="button"
                id="btn-hero-continue"
                className="btn-primary"
                onClick={() => openNameDetail(lastRead.id)}
              >
                <Play size={15} fill="currentColor" />
                Play #{lastRead.id}
              </button>
              <button
                type="button"
                id="btn-hero-dhyana"
                className="btn-secondary"
                onClick={() => setActiveTab("dhyana")}
              >
                <Sparkles size={15} color="var(--gold)" />
                Dhyana
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flexShrink: 0, alignSelf: "center" }}>
            <div
              ref={parallaxRef}
              className="hero-darshan-frame hero-parallax-frame"
              style={{ position: "relative", background: "#140A12" }}
            >
              {DARSHAN_GALLERY.map((slide) => {
                const isShown = slide.id === darshanIdx;
                // Render slide 0 immediately; mount slides 1 & 2 once ambientReady (or if selected) so they pre-decode cleanly
                if (slide.id !== 0 && !ambientReady && !isShown) return null;
                return (
                  <img
                    key={slide.id}
                    src={slide.src}
                    alt={isShown ? slide.alt : ""}
                    aria-hidden={isShown ? undefined : "true"}
                    fetchPriority={slide.id === 0 ? "high" : "low"}
                    decoding="async"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center top",
                      opacity: isShown ? 1 : 0,
                      zIndex: isShown ? 2 : 1,
                      transition: "opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)",
                      pointerEvents: "none",
                      display: "block",
                    }}
                  />
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 5 }} role="tablist" aria-label="Switch Maa Lalita Darshan artwork">
              {DARSHAN_GALLERY.map((item) => {
                const selected = item.id === darshanIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setDarshanIdx(item.id)}
                    style={{
                      border: selected ? "1px solid var(--gold)" : "1px solid var(--hair-strong)",
                      background: selected ? "var(--crimson)" : "var(--surface-solid)",
                      color: selected ? "#FFFFFF" : "var(--ink-2)",
                      borderRadius: 999,
                      padding: "3px 9px",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {lang === "hi" ? item.labelHi : item.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Instant 1-Glance Quick Access Bar (Makes the whole app obvious in 1 second) */}
      <section className="hero-stat-grid" aria-label={lang === "hi" ? "मुख्य विभाग" : "Quick Highlights"}>
        <button
          type="button"
          className="hero-stat-pill"
          onClick={() => setActiveTab("names")}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--crimson-deep)", fontWeight: 700, fontSize: "1.06rem" }} className="font-mono-label">
            <Headphones size={15} />
            1,000
          </span>
          <span className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.75rem", color: "var(--mute)", fontWeight: 600, lineHeight: 1.3 }}>
            {lang === "hi" ? "नाम व ऑडियो" : "Audio Names"}
          </span>
        </button>

        <button
          type="button"
          className="hero-stat-pill"
          onClick={() => openNameDetail(videoNames[0]?.id ?? 1, "video")}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--gold-text)", fontWeight: 700, fontSize: "1.06rem" }} className="font-mono-label">
            <Video size={15} />
            {shownVideoCount}
          </span>
          <span className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.75rem", color: "var(--mute)", fontWeight: 600, lineHeight: 1.3 }}>
            {lang === "hi" ? "ध्यान वीडियो" : "Dhyana Videos"}
          </span>
        </button>

        <button
          type="button"
          className="hero-stat-pill"
          onClick={() => setActiveTab("dhyana")}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--crimson-deep)", fontWeight: 700, fontSize: "1.06rem" }} className="font-mono-label">
            <Sparkles size={15} />
            4 + 15
          </span>
          <span className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.75rem", color: "var(--mute)", fontWeight: 600, lineHeight: 1.3 }}>
            {lang === "hi" ? "ध्यान व स्तोत्र" : "Dhyana & Stotras"}
          </span>
        </button>
      </section>

      {/* Continue Listening Card (Audible-style) */}
      <section className="card reveal-on-scroll" aria-label={lang === "hi" ? "आगे सुनें" : "Continue Listening"}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <span className="label-pill-shloka" style={{ marginBottom: 0 }}>
            {lang === "hi" ? "जहाँ छोड़ा था वहाँ से आगे" : "CONTINUE LISTENING"}
          </span>
          <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
            {lang === "hi"
              ? `नाम ${lastRead.id}/1000 · श्लोक ${lastRead.shlokaId}`
              : `Chapter ${lastRead.id}/1000 · Shloka ${lastRead.shlokaId}`}
          </span>
        </div>

        <h2
          className="font-sacred"
          style={{ fontSize: "1.52rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
        >
          {lastRead.id}. {lastRead.sanskrit}
        </h2>
        <p style={{ fontSize: "0.82rem", color: "var(--gold)", fontWeight: 600, margin: "0 0 10px" }}>
          {lastRead.iast}
        </p>
        <p
          className={lang === "hi" ? "font-dev" : ""}
          style={{ fontSize: "0.93rem", lineHeight: 1.72, color: "var(--ink-2)", margin: "0 0 18px" }}
        >
          {lang === "hi" ? lastRead.hindiMeaning : lastRead.englishMeaning}
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            id="btn-continue-play-stream"
            className={isContinuePlaying ? "btn-pause-saffron" : "btn-primary"}
            onClick={() => {
              if (isContinuePlaying) togglePlayPause();
              else playFromHere(lastRead.id);
            }}
          >
            {isContinuePlaying ? <Pause size={15} /> : <Headphones size={15} />}
            {isContinuePlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => openNameDetail(lastRead.id)}
          >
            Chapters &amp; Player
          </button>
        </div>
      </section>

      {/* Signature Journey: Navavarana Yatra (9 Enclosures, Gate -> Bindu — mounted post-load idle below the fold) */}
      {ambientReady && <NavavaranaExplorer />}

      {/* Spotify-style Daily Mix (10 / 25) */}
      <section id="home-daily-mix" className="card-tinted reveal-on-scroll" style={{ scrollMarginTop: 90 }} aria-label={lang === "hi" ? "दैनिक नाम बैच" : "Daily Sadhana Mix"}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 10,
          }}
        >
          <div>
            <div className="font-mono-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700, marginBottom: 4 }}>
              <Sparkles size={13} />
              {lang === "hi"
                ? `दैनिक अभ्यास · नाम ${dailyMixStart}–${dailyMixEnd}`
                : `DAILY MIX · NAMES ${dailyMixStart}–${dailyMixEnd}`}
            </div>
            <h2 className="font-sacred" style={{ fontSize: "1.28rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
              {lang === "hi" ? `आज के ${dailyBatchSize} पावन नाम` : `Today’s ${dailyBatchSize} Sacred Names`}
            </h2>
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            {([10, 25] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                className={`chip ${dailyBatchSize === sz ? "active" : ""}`}
                onClick={() => setDailyBatchSize(sz)}
                style={{ padding: "5px 12px", fontSize: "0.76rem" }}
              >
                {lang === "hi" ? `${sz} नाम` : `${sz} Names`}
              </button>
            ))}
          </div>
        </div>

        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--ink-2)", margin: "0 0 14px", lineHeight: 1.6 }}>
          {lang === "hi"
            ? "एक टैप में आज के नाम लगातार सुनें—अगला नाम अपने-आप चलता रहेगा।"
            : "Start a calm daily session—queues today’s batch automatically in Up Next."}
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            id="btn-play-daily-mix"
            className="btn-primary"
            onClick={() => playPlaylist(dailyMixIds)}
          >
            <Play size={14} fill="currentColor" />
            Play Daily Mode ({dailyMixIds.length})
          </button>
          <span className="font-mono-label" style={{ fontSize: "0.74rem", color: "var(--mute)" }}>
            {lang === "hi" ? `${completedIds.length}/1000 पूर्ण` : `${completedIds.length}/1000 practiced`}
          </span>
        </div>
      </section>

      {/* Morning Routine & Evening Prayers Quick Cards */}
      <section className="reveal-on-scroll" aria-label={lang === "hi" ? "प्रातः और संध्या साधना" : "Morning and Evening Routines"}>
        <h2 className="font-sacred" style={{ fontSize: "1.28rem", fontWeight: 700, margin: "0 0 12px", color: "var(--ink)" }}>
          {lang === "hi" ? "प्रातः और संध्या साधना" : "Morning & Evening Routines"}
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
          }}
        >
          <div className="card-flat" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div className="font-mono-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700, marginBottom: 6 }}>
                <Sun size={13} />
                {lang === "hi" ? "प्रातः साधना" : "MORNING ROUTINE"}
              </div>
              <div className="font-sacred" style={{ fontSize: "1.14rem", fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
                {lang === "hi" ? "प्रातः केशादि-पाद ध्यान" : "Morning Keshadi-Pada Dhyana"}
              </div>
              <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "7 शांत चरण + आपका असली प्रातः ध्यान ऑडियो"
                  : "7 guided steps + original morning Dhyana audio"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                id="btn-home-morning-audio"
                className="btn-primary"
                style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                onClick={() => playDhyanaAudio("keshadi")}
              >
                <Headphones size={14} />
                Play
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                onClick={() => setActiveTab("dhyana")}
              >
                Open Dhyana
              </button>
            </div>
          </div>

          <div className="card-flat" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div className="font-mono-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--crimson-deep)", fontWeight: 700, marginBottom: 6 }}>
                <Moon size={13} />
                {lang === "hi" ? "संध्या प्रार्थना" : "EVENING PRAYERS"}
              </div>
              <div className="font-sacred" style={{ fontSize: "1.14rem", fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
                {lang === "hi" ? "संध्या प्रार्थना और 24 संवाद" : "Evening Prayers & 24 Dialogues"}
              </div>
              <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", lineHeight: 1.55 }}>
                {lang === "hi"
                  ? "क्षमा-प्रार्थना, ललिता पञ्चरत्नम्, सौन्दर्यलहरी व श्रीललितानन्दलहरी"
                  : "Forgiveness prayer, Lalita Pancharatnam, Soundarya Lahari & 24 Lahari dialogues"}
              </div>
            </div>
            <button
              type="button"
              id="btn-home-evening-prayers"
              className="btn-secondary"
              style={{ alignSelf: "flex-start", padding: "8px 14px", fontSize: "0.8rem" }}
              onClick={() => setActiveTab("dhyana")}
            >
              {lang === "hi" ? "प्रार्थनाएँ खोलें" : "Open Prayers"}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Recently Played Horizontal Strip (Spotify-style) */}
      {recentItems.length > 0 && (
        <section aria-label={lang === "hi" ? "हाल ही में सुना गया" : "Recently Played"}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <h2 className="font-sacred" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "1.22rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
              <Clock size={16} color="var(--gold)" />
              {lang === "hi" ? "हाल ही में सुना गया" : "Recently Played"}
            </h2>
            <button
              type="button"
              className="btn-ghost"
              style={{ fontSize: "0.78rem", padding: "4px 8px" }}
              onClick={() => setActiveTab("names")}
            >
              {lang === "hi" ? "सभी 1,000 नाम →" : "All 1,000 →"}
            </button>
          </div>
          <div className="no-scrollbar" style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
            {recentItems.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => openNameDetail(n.id)}
                className="card-flat"
                style={{
                  minWidth: 164,
                  maxWidth: 184,
                  padding: "12px 14px",
                  textAlign: "left",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--crimson-deep)", fontWeight: 700, marginBottom: 4 }}>
                  #{n.id} · {lang === "hi" ? `श्लोक ${n.shlokaId}` : `Shloka ${n.shlokaId}`}
                </div>
                <div
                  className="font-sacred"
                  style={{
                    fontSize: "1.06rem",
                    fontWeight: 700,
                    color: "var(--ink)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    marginBottom: 2,
                  }}
                >
                  {n.sanskrit}
                </div>
                <div
                  style={{
                    fontSize: "0.74rem",
                    color: "var(--mute)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {n.iast}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Original Dhyana Videos (dynamic list from verified R2/bundled videos) */}
      {videoNames.length > 0 && (
        <section aria-label={lang === "hi" ? "असली ध्यान वीडियो" : "Original Dhyana Videos"}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <h2
              className="font-sacred"
              style={{ fontSize: "1.24rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}
            >
              {lang === "hi"
                ? `ध्यान वीडियो (${shownVideoCount} उपलब्ध)`
                : `Dhyana Videos (${shownVideoCount} Ready)`}
            </h2>
            <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--gold-text)", fontWeight: 600 }}>
              {lang === "hi" ? "ऑडियो / वीडियो" : "Audio / Video"}
            </span>
          </div>
          <div className="editorial-list">
            {videoNames.slice(0, 6).map((n) => (
              <button
                key={n.id}
                type="button"
                id={`btn-home-video-${n.id}`}
                className="editorial-row"
                onClick={() => openNameDetail(n.id, "video")}
                style={{ alignItems: "center" }}
              >
                <div className="name-index">{n.id}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="font-sacred" style={{ fontSize: "1.12rem", color: "var(--ink)" }}>
                    {n.sanskrit}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--mute)" }}>
                    {n.iast} · {lang === "hi" ? "वीडियो और ऑडियो दोनों उपलब्ध" : "Both Video & Audio Only"}
                  </div>
                </div>
                <span
                  className="font-mono-label"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: "0.72rem",
                    color: "var(--gold-text)",
                    fontWeight: 600,
                  }}
                >
                  <Video size={14} />
                  {lang === "hi" ? "देखें" : "Watch"}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Quiet, Undistracted Optional Cloud Sync Card at Bottom of Home (Never Forced!) */}
      <OptionalSyncCard compact />
    </div>
  );
}
