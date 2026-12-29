"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Compass } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAVAVARANA_STEPS, type AvaranaTarget } from "@/data/navavarana";
import { SriChakraAmbient } from "./SriChakraAmbient";

export function NavavaranaExplorer() {
  const { lang, setActiveTab, setFocusOpen, playNameMeaning, lastReadId } = useSanctuary();
  const [activeId, setActiveId] = useState<number>(1);
  const cardRefs = useRef<Record<number, HTMLElement | null>>({});
  const manualLockUntilRef = useRef<number>(0);

  // Native scroll-stepped IntersectionObserver (zero scroll-hijacking, respects immediate tap highlight!)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualLockUntilRef.current) return;
        let bestId: number | null = null;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const idNum = Number((entry.target as HTMLElement).dataset.avaranaStep);
            if (idNum >= 1 && idNum <= 9) {
              bestRatio = entry.intersectionRatio;
              bestId = idNum;
            }
          }
        }
        if (bestId !== null) {
          setActiveId(bestId);
        }
      },
      { rootMargin: "-28% 0px -45% 0px", threshold: [0.15, 0.4, 0.7] }
    );

    for (const step of NAVAVARANA_STEPS) {
      const el = cardRefs.current[step.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const jumpToStep = (id: number) => {
    manualLockUntilRef.current = Date.now() + 750;
    setActiveId(id);
    const el = cardRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const navigateTarget = (target: AvaranaTarget) => {
    switch (target) {
      case "home-top":
        window.scrollTo({ top: 0, behavior: "smooth" });
        break;
      case "daily-sadhana": {
        const el = document.getElementById("home-daily-mix");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          setActiveTab("names");
        }
        break;
      }
      case "dhyana-hub":
        if (typeof window !== "undefined") {
          window.history.pushState(null, "", "#dhyana");
        }
        setActiveTab("dhyana");
        window.setTimeout(() => window.dispatchEvent(new CustomEvent("sld-dhyana-reset")), 40);
        break;
      case "names":
        setActiveTab("names");
        break;
      case "dhyana-audio":
        setActiveTab("dhyana");
        if (typeof window !== "undefined") {
          window.history.replaceState({ dhyanaView: "audio" }, "", "#dhyana-audio");
          window.setTimeout(() => window.dispatchEvent(new HashChangeEvent("hashchange")), 30);
        }
        break;
      case "progress":
        setActiveTab("progress");
        break;
      case "dhyana-keshadi":
        setActiveTab("dhyana");
        if (typeof window !== "undefined") {
          window.history.replaceState({ dhyanaView: "keshadi" }, "", "#dhyana-keshadi");
          window.setTimeout(() => window.dispatchEvent(new HashChangeEvent("hashchange")), 30);
        }
        break;
      case "dhyana-lahari":
        setActiveTab("dhyana");
        if (typeof window !== "undefined") {
          window.history.replaceState({ dhyanaView: "lahari" }, "", "#dhyana-lahari");
          window.setTimeout(() => window.dispatchEvent(new HashChangeEvent("hashchange")), 30);
        }
        break;
      case "focus-sanctuary":
        playNameMeaning(lastReadId || 1);
        setFocusOpen(true);
        break;
    }
  };

  const activeStep = NAVAVARANA_STEPS.find((s) => s.id === activeId) ?? NAVAVARANA_STEPS[0];

  return (
    <section
      id="navavarana-explorer"
      className="card navavarana-section"
      aria-label={lang === "hi" ? "नवावरण यात्रा — द्वार से बिन्दु तक" : "Navavarana Yatra — From Outer Gate to Central Bindu"}
    >
      {/* Section Header */}
      <div style={{ marginBottom: 16 }}>
        <div
          className="font-mono-label"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.68rem",
            color: "var(--crimson-deep)",
            background: "var(--crimson-soft)",
            padding: "4px 10px",
            borderRadius: 999,
            fontWeight: 700,
            letterSpacing: "0.06em",
            marginBottom: 8,
          }}
        >
          <Compass size={13} />
          {lang === "hi" ? "नवावरण यात्रा · द्वार से बिन्दु तक" : "NAVAVARANA YATRA · GATE TO BINDU"}
        </div>
        <h2
          className="font-sacred"
          style={{ fontSize: "1.42rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.3 }}
        >
          {lang === "hi" ? "श्रीचक्र के 9 आवरण (संहार-क्रम)" : "Nine Enclosures of Sri Chakra (Samhara-Krama)"}
        </h2>
        <p
          className={lang === "hi" ? "font-dev" : ""}
          style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}
        >
          {lang === "hi"
            ? "बाहरी भूपुर (1) से केन्द्र बिन्दु (9) तक स्क्रॉल करें या किसी भी आवरण पर टैप करें।"
            : "Scroll smoothly or tap any ring (1–9) to journey inward from the outer Bhupura gate to the central Bindu."}
        </p>
      </div>

      {/* 2-Column on Desktop (Sticky Diagram Left + 9 Cards Right); Sticky Diagram Top on Mobile */}
      <div className="navavarana-grid">
        {/* Sticky Sri Chakra Explorer Column */}
        <div className="navavarana-sticky-col">
          <div className="navavarana-diagram-box">
            <SriChakraAmbient
              mode="explorer"
              activeAvarana={activeId}
              onSelectAvarana={jumpToStep}
              style={{ width: "100%", maxWidth: 260, height: "auto", display: "block", margin: "0 auto" }}
            />

            {/* Active Ring Caption */}
            <div style={{ textAlign: "center", marginTop: 10 }}>
              <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--gold-text)", fontWeight: 700 }}>
                {lang === "hi" ? `आवरण ${activeStep.id} / 9` : `AVARANA ${activeStep.id} OF 9`}
              </div>
              <div
                className={lang === "hi" ? "font-sacred" : ""}
                style={{ fontSize: "1.02rem", fontWeight: 700, color: "var(--ink)", lineHeight: 1.35 }}
              >
                {lang === "hi" ? activeStep.chakraHi : activeStep.chakraRoman}
              </div>
              <div style={{ fontSize: "0.76rem", color: "var(--mute)" }}>
                {lang === "hi"
                  ? `${activeStep.geometryHi} · ${activeStep.deviHi}`
                  : `${activeStep.geometryEn} · ${activeStep.deviRoman}`}
              </div>
            </div>

            {/* 1..9 Accessible Indicator Dots (44px touch targets) */}
            <div
              role="tablist"
              aria-label={lang === "hi" ? "9 आवरण चुनें" : "Select Avarana 1 to 9"}
              className="navavarana-dots"
            >
              {NAVAVARANA_STEPS.map((step) => {
                const isActive = step.id === activeId;
                return (
                  <button
                    key={step.id}
                    type="button"
                    id={`btn-avarana-dot-${step.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={
                      lang === "hi"
                        ? `आवरण ${step.id}: ${step.chakraHi}`
                        : `Avarana ${step.id}: ${step.chakraRoman}`
                    }
                    className={`navavarana-dot-btn ${isActive ? "is-active" : ""}`}
                    onClick={() => jumpToStep(step.id)}
                  >
                    <span className="navavarana-dot-pill font-mono-label">{step.id}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 9 Step Cards (ALWAYS opacity: 1 — zero reveal-on-scroll hiding!) */}
        <div className="navavarana-steps-col">
          {NAVAVARANA_STEPS.map((step) => {
            const isActive = step.id === activeId;
            return (
              <article
                key={step.id}
                ref={(el) => {
                  cardRefs.current[step.id] = el;
                }}
                data-avarana-step={step.id}
                className={`navavarana-step-card ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveId(step.id)}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span className="navavarana-step-num font-mono-label">{step.id}</span>
                    <div>
                      <h3
                        className={lang === "hi" ? "font-sacred" : ""}
                        style={{ fontSize: "1.04rem", fontWeight: 700, margin: 0, color: "var(--ink)", lineHeight: 1.3 }}
                      >
                        {lang === "hi" ? step.chakraHi : step.chakraRoman}
                      </h3>
                      <div style={{ fontSize: "0.74rem", color: "var(--mute)", fontWeight: 600 }}>
                        {lang === "hi"
                          ? `${step.chakraRoman} · ${step.geometryHi}`
                          : `${step.geometryEn}`}
                      </div>
                    </div>
                  </div>

                  <span
                    className="font-mono-label"
                    style={{
                      fontSize: "0.68rem",
                      padding: "3px 9px",
                      borderRadius: 999,
                      background: "var(--gold-soft)",
                      color: "var(--ink)",
                      border: "1px solid var(--hair-strong)",
                      fontWeight: 700,
                    }}
                  >
                    {lang === "hi" ? step.deviHi : step.deviRoman}
                  </span>
                </div>

                <p
                  className={lang === "hi" ? "font-dev" : ""}
                  style={{ fontSize: "0.86rem", color: "var(--ink-2)", lineHeight: 1.58, margin: "0 0 12px" }}
                >
                  {lang === "hi" ? step.meaningHi : step.meaningEn}
                </p>

                <button
                  type="button"
                  id={`btn-avarana-go-${step.id}`}
                  className={`navavarana-action-btn ${isActive ? "is-active" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateTarget(step.target);
                  }}
                >
                  {lang === "hi" ? step.ctaHi : step.ctaEn}
                  <ArrowRight size={14} />
                </button>
              </article>
            );
          })}

          {/* Transparent Note: Traditional names vs UI navigation metaphor */}
          <p
            className={lang === "hi" ? "font-dev" : ""}
            style={{ fontSize: "0.74rem", color: "var(--mute)", margin: "4px 4px 0", lineHeight: 1.55 }}
          >
            {lang === "hi"
              ? "नोट: चक्र एवं देवी के नाम पारंपरिक श्रीविद्या परंपरा से हैं; ऐप के विभिन्न विभागों से इनका जुड़ाव केवल सहज नेविगेशन के लिए बनाया गया है।"
              : "Note: The nine Chakra and Devi names are traditional Sri Vidya terms; their links to app sections serve purely as a gentle navigation guide."}
          </p>
        </div>
      </div>
    </section>
  );
}
