"use client";

import {
  ArrowRight,
  Clock,
  Headphones,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
  Video,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, getNameById } from "@/lib/data";
import { isVideoAvailableForName } from "@/lib/audio";

export function HomeView() {
  const {
    lang,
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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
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
            Sri Vidya Sanctuary · 1,000 Verified Names
          </div>
          <h1
            className="font-sacred"
            style={{
              fontSize: "clamp(1.8rem, 4.8vw, 2.5rem)",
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
              fontSize: "0.95rem",
              lineHeight: 1.66,
              color: "var(--ink-2)",
              margin: "0 0 20px",
            }}
          >
            {lang === "hi"
              ? "आज बिना उलझन के शांत साधना करें—सुबह केशादि-पाद ध्यान, फिर 1,000 नाम और शुद्ध अर्थ (ऑडियो/वीडियो), और संध्या प्रार्थना।"
              : "A calm, ad-free devotional sanctuary—morning Keshadi-Pada Dhyana, all 1,000 verified Names with audio & video, and evening prayers."}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              id="btn-hero-continue"
              className="btn-primary"
              onClick={() => openNameDetail(lastRead.id)}
            >
              <Play size={15} fill="currentColor" />
              Continue Listening (#{lastRead.id})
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

      {/* Continue Listening Card (Audible-style) */}
      <section className="card" aria-label="Continue Listening">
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
          <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--crimson-deep)", letterSpacing: "0.08em", fontWeight: 700 }}>
            CONTINUE LISTENING
          </span>
          <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
            Chapter {lastRead.id}/1000 · Shloka {lastRead.shlokaId}
          </span>
        </div>

        <h2
          className="font-sacred"
          style={{ fontSize: "1.52rem", fontWeight: 700, margin: "0 0 5px", color: "var(--ink)" }}
        >
          {lastRead.id}. {lastRead.sanskrit}
        </h2>
        <p style={{ fontSize: "0.84rem", color: "var(--gold)", fontWeight: 600, margin: "0 0 10px" }}>
          {lastRead.iast}
        </p>
        <p
          className={lang === "hi" ? "font-dev" : ""}
          style={{ fontSize: "0.93rem", lineHeight: 1.72, color: "var(--ink-2)", margin: "0 0 16px" }}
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
            {isContinuePlaying ? "Pause Audio" : "Listen Now"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => openNameDetail(lastRead.id)}
          >
            Open Chapter Player
          </button>
        </div>
      </section>

      {/* Spotify-style Daily Mix (10 / 25) */}
      <section className="card-tinted" aria-label="Daily Sadhana Mix">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 12,
          }}
        >
          <div>
            <div className="font-mono-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700, marginBottom: 4 }}>
              <Sparkles size={13} />
              DAILY MIX · NAMES {dailyMixStart}–{dailyMixEnd}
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
                {sz} Names
              </button>
            ))}
          </div>
        </div>

        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--ink-2)", margin: "0 0 14px", lineHeight: 1.6 }}>
          {lang === "hi"
            ? "एक टैप में आज का बैच सुनें—सारे नाम अपने-आप Up Next Queue में जुड़ जाएँगे।"
            : "Start a calm daily session—queues today’s batch automatically in Up Next."}
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            id="btn-play-daily-mix"
            className="btn-primary"
            onClick={() => playPlaylist(dailyMixIds)}
          >
            <Play size={14} fill="currentColor" />
            Play Daily Mix ({dailyMixIds.length})
          </button>
          <span className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
            {completedIds.length}/1000 practiced
          </span>
        </div>
      </section>

      {/* Morning Routine & Evening Prayers Quick Cards */}
      <section aria-label="Morning and Evening Routines">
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
                MORNING ROUTINE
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
                Listen
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                onClick={() => setActiveTab("dhyana")}
              >
                Read Steps
              </button>
            </div>
          </div>

          <div className="card-flat" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div className="font-mono-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--crimson-deep)", fontWeight: 700, marginBottom: 6 }}>
                <Moon size={13} />
                EVENING PRAYERS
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
              Open Prayers
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Recently Played Horizontal Strip (Spotify-style) */}
      {recentItems.length > 0 && (
        <section aria-label="Recently Played">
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
              All 1,000 →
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
                  #{n.id} · Shloka {n.shlokaId}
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
        <section aria-label="Original Dhyana Videos">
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
                ? `असली ध्यान वीडियो (${videoNames.length} उपलब्ध)`
                : `Original Dhyana Videos (${videoNames.length} Ready)`}
            </h2>
            <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--gold)" }}>
              Audio / Video
            </span>
          </div>
          <div className="editorial-list">
            {videoNames.slice(0, 6).map((n) => (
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
      )}
    </div>
  );
}
