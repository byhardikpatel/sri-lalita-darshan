"use client";

import { ArrowRight, Headphones, Pause, Play, Video } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, getNameById } from "@/lib/data";

export function HomeView() {
  const {
    lang,
    lastReadId,
    completedIds,
    openNameDetail,
    playFromHere,
    currentTrack,
    isPlaying,
    togglePlayPause,
    setActiveTab,
  } = useSanctuary();

  const lastRead = getNameById(lastReadId) ?? NAMES_DATA[0];
  const isContinuePlaying = currentTrack?.nameId === lastRead.id && isPlaying;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      {/* Spacious Sanctuary Hero */}
      <section className="hero-card" aria-label="Welcome to Sri Lalita Darshan">
        <img
          src="/images/hero-sanctuary.jpg"
          alt="Crimson lotus flower beside a brushed gold Sri Yantra medallion on cream travertine stone"
        />
        <div className="hero-scrim" />
        <div className="hero-body">
          <div
            className="font-mono-label"
            style={{
              fontSize: "0.72rem",
              letterSpacing: "0.1em",
              color: "var(--crimson-deep)",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Sri Vidya Sanctuary
          </div>
          <h1
            className="font-sacred"
            style={{
              fontSize: "clamp(1.85rem, 4.8vw, 2.55rem)",
              fontWeight: 700,
              lineHeight: 1.24,
              margin: "0 0 12px",
              color: "var(--ink)",
            }}
          >
            {lang === "hi" ? "ॐ श्रीमात्रे नमः" : "Quiet Grace, One Name at a Time"}
          </h1>
          <p
            className={lang === "hi" ? "font-dev" : ""}
            style={{
              fontSize: "0.96rem",
              lineHeight: 1.66,
              color: "var(--ink-2)",
              margin: "0 0 22px",
            }}
          >
            {lang === "hi"
              ? "आज बिना उलझन के बस तीन शांत चरणों में साधना करें—पहले ध्यान, फिर नाम और अर्थ (ऑडियो/वीडियो), और अंत में समर्पण प्रार्थना।"
              : "A calm, unhurried morning path in three simple steps—Dhyana first, then the sacred Names with audio or video, ending in quiet prayer."}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              id="btn-hero-continue"
              className="btn-primary"
              onClick={() => openNameDetail(lastRead.id)}
            >
              <Play size={15} fill="currentColor" />
              Continue Sadhana (#{lastRead.id})
            </button>
            <button
              type="button"
              id="btn-hero-dhyana"
              className="btn-secondary"
              onClick={() => setActiveTab("dhyana")}
            >
              Open Dhyana
            </button>
          </div>
        </div>
      </section>

      {/* Today's Simple 3-Step Path (crystal clear guide — no tiny box clutter) */}
      <section aria-label="Today's Simple Reading Path">
        <div style={{ marginBottom: 14 }}>
          <h2
            className="font-sacred"
            style={{ fontSize: "1.35rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
          >
            {lang === "hi" ? "कैसे पढ़ें — आज का सरल क्रम" : "How to Begin — 3 Simple Steps"}
          </h2>
          <p style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "सीधे किसी भी चरण पर टैप करें—पूरा रास्ता अपने-आप खुल जाएगा।"
              : "Tap any step below to move calmly through your daily practice."}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <button
            type="button"
            id="btn-path-step-1"
            className="path-row"
            onClick={() => setActiveTab("dhyana")}
          >
            <div className="path-num">1</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "1.02rem", fontWeight: 700, color: "var(--ink)", marginBottom: 3 }}>
                {lang === "hi" ? "केशादि-पाद ध्यान (प्रातः ध्यान)" : "Keshadi-Pada Dhyana"}
              </div>
              <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", lineHeight: 1.5 }}>
                {lang === "hi"
                  ? "7 आसान, एक-एक करके खुलने वाले चरण + आपका असली प्रातः ध्यान ऑडियो"
                  : "7 guided step-by-step screens + your original morning Dhyana audio"}
              </div>
            </div>
            <ArrowRight size={18} color="var(--gold)" />
          </button>

          <button
            type="button"
            id="btn-path-step-2"
            className="path-row"
            onClick={() => setActiveTab("names")}
          >
            <div className="path-num">2</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "1.02rem", fontWeight: 700, color: "var(--ink)", marginBottom: 3 }}>
                {lang === "hi" ? "श्रीललिता सहस्रनाम (1,000 नाम)" : "1000 Sacred Names & Shlokas"}
              </div>
              <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", lineHeight: 1.5 }}>
                {lang === "hi"
                  ? "1–50 असली हिंदी ऑडियो • 1–5 इमेज-वीडियो के साथ या केवल ऑडियो सुनें"
                  : "Names 1–50 original audio • Names 1–5 with Audio Only or Video option"}
              </div>
            </div>
            <ArrowRight size={18} color="var(--gold)" />
          </button>

          <button
            type="button"
            id="btn-path-step-3"
            className="path-row"
            onClick={() => setActiveTab("progress")}
          >
            <div className="path-num">3</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "1.02rem", fontWeight: 700, color: "var(--ink)", marginBottom: 3 }}>
                {lang === "hi" ? "आपकी यात्रा, बुकमार्क और अक्षर का आकार" : "Progress, Bookmarks & Text Size"}
              </div>
              <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", lineHeight: 1.5 }}>
                {lang === "hi"
                  ? `${completedIds.length} / 1,000 नाम अभ्यास पूर्ण • बिना लॉगिन फ़ोन पर सुरक्षित`
                  : `${completedIds.length} / 1,000 names practiced • Saved privately on device`}
              </div>
            </div>
            <ArrowRight size={18} color="var(--gold)" />
          </button>
        </div>
      </section>

      {/* Where You Left Off (single clean card) */}
      <section className="card" aria-label="Continue Sadhana">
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
          <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--crimson-deep)", letterSpacing: "0.08em" }}>
            CONTINUE WHERE YOU LEFT OFF
          </span>
          <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
            Shloka {lastRead.shlokaId} · #{lastRead.id}
          </span>
        </div>

        <h2
          className="font-sacred"
          style={{ fontSize: "1.55rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}
        >
          {lastRead.id}. {lastRead.sanskrit}
        </h2>
        <p style={{ fontSize: "0.84rem", color: "var(--gold)", fontWeight: 600, margin: "0 0 10px" }}>
          {lastRead.iast}
        </p>
        <p
          className={lang === "hi" ? "font-dev" : ""}
          style={{ fontSize: "0.94rem", lineHeight: 1.72, color: "var(--ink-2)", margin: "0 0 18px" }}
        >
          {lang === "hi" ? lastRead.hindiMeaning : lastRead.englishMeaning}
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            id="btn-continue-play-stream"
            className={isContinuePlaying ? "btn-pause-saffron" : "btn-primary"}
            onClick={() => {
              if (isContinuePlaying) {
                togglePlayPause();
              } else {
                playFromHere(lastRead.id);
              }
            }}
          >
            {isContinuePlaying ? <Pause size={15} /> : <Headphones size={15} />}
            {isContinuePlaying ? "Pause Audio" : "Play Original Audio"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => openNameDetail(lastRead.id)}
          >
            Open Full Shloka &amp; Video
          </button>
        </div>
      </section>

      {/* Original Dhyana Videos (1–5) — clean hairline editorial list */}
      <section aria-label="Original Dhyana Videos 1 to 5">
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
            style={{ fontSize: "1.28rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}
          >
            {lang === "hi" ? "असली ध्यान वीडियो (नाम 1–5)" : "Watch Original Dhyana Videos (1–5)"}
          </h2>
          <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--gold)" }}>
            Audio / Video
          </span>
        </div>
        <div className="editorial-list">
          {NAMES_DATA.slice(0, 5).map((n) => (
            <button
              key={n.id}
              type="button"
              id={`btn-home-video-${n.id}`}
              className="editorial-row"
              onClick={() => openNameDetail(n.id)}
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
                  color: "var(--gold)",
                  fontWeight: 600,
                }}
              >
                <Video size={14} />
                Open
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
