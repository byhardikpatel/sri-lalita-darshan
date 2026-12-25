"use client";

import { ArrowRight, Bookmark, Heart, Type } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { GUIDED_PATHWAYS, NAMES_META, getNameById } from "@/lib/data";

export function ProgressView() {
  const {
    lang,
    completedIds,
    bookmarks,
    openNameDetail,
    fontScale,
    setFontScale,
  } = useSanctuary();

  const totalGoal = 1000;
  const completedCount = completedIds.length;
  const pct = Math.min(100, (completedCount / totalGoal) * 100);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const bookmarkedItems = bookmarks
    .map((id) => getNameById(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
          {lang === "hi" ? "आप यहाँ हैं · आपकी यात्रा" : "YOU ARE HERE · PROGRESS & SETTINGS"}
        </div>
        <h1
          className="font-sacred"
          style={{
            fontSize: "2rem",
            fontWeight: 700,
            margin: "0 0 4px",
            color: "var(--ink)",
          }}
        >
          Progress
        </h1>
        <p style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0 }}>
          Saved privately on your device · Zero login, zero tracking
        </p>
      </div>

      {/* Progress Ring Card */}
      <section
        className="card"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          flexWrap: "wrap",
        }}
        aria-label="1000-name journey progress"
      >
        <div style={{ position: "relative", width: 138, height: 138, flexShrink: 0 }}>
          <svg width="138" height="138" viewBox="0 0 138 138">
            <circle
              cx="69"
              cy="69"
              r={radius}
              fill="none"
              stroke="var(--surface-soft)"
              strokeWidth="10"
            />
            <circle
              cx="69"
              cy="69"
              r={radius}
              fill="none"
              stroke="var(--gold)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 69 69)"
              style={{ transition: "stroke-dashoffset 0.5s ease" }}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <div
              className="font-mono-label"
              style={{ fontSize: "1.35rem", fontWeight: 500, color: "var(--ink)" }}
            >
              {completedCount}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--mute)" }}>of 1,000</div>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <h2 style={{ fontSize: "1.08rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}>
            Your Sadhana Journey
          </h2>
          <p
            className={lang === "hi" ? "font-dev" : ""}
            style={{ fontSize: "0.88rem", color: "var(--ink-2)", lineHeight: 1.62, margin: "0 0 12px" }}
          >
            {lang === "hi"
              ? "जल्दबाज़ी नहीं—प्रतिदिन केवल कुछ नाम प्रेम और मौन के साथ सुनना ही पर्याप्त है।"
              : "No rush or streak pressure—simply lingering with a few names each morning is enough."}
          </p>
          <div
            className="font-mono-label"
            style={{ fontSize: "0.72rem", color: "var(--mute)" }}
          >
            {bookmarks.length} bookmarks · {NAMES_META.curatedCount} / 1,000 Sanskrit names loaded
          </div>
        </div>
      </section>

      {/* Reading Font Size */}
      <section className="card-flat" aria-label="Reading Comfort">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.88rem", fontWeight: 600 }}>
            <Type size={16} color="var(--crimson-deep)" />
            Scriptural Text Size
          </span>
          <span className="font-mono-label" style={{ fontSize: "0.74rem", color: "var(--mute)" }}>
            {Math.round(fontScale * 100)}%
          </span>
        </div>
        <input
          type="range"
          className="sanctuary-range"
          min={0.9}
          max={1.35}
          step={0.05}
          value={fontScale}
          onChange={(e) => setFontScale(Number(e.target.value))}
          aria-label="Adjust scriptural font size"
        />
      </section>

      {/* Bookmarks */}
      <section className="card" aria-label="Bookmarks">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <Bookmark size={16} color="var(--gold)" fill="var(--gold)" />
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0 }}>
            Bookmarks
          </h2>
        </div>

        {bookmarkedItems.length === 0 ? (
          <p style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0 }}>
            Tap the bookmark icon on any name to keep it close for daily reflection.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {bookmarkedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="name-row"
                style={{ padding: "12px 14px", alignItems: "center" }}
                onClick={() => openNameDetail(item.id)}
              >
                <div className="name-index" style={{ minWidth: 34, height: 34, fontSize: "0.74rem" }}>
                  {item.id}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="font-sacred" style={{ fontSize: "1.04rem", color: "var(--ink)" }}>
                    {item.sanskrit}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "var(--mute)" }}>{item.iast}</div>
                </div>
                <ArrowRight size={15} color="var(--mute)" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Guided Pathways */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }} aria-label="Guided Pathways">
        <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: "0 0 2px", color: "var(--ink)" }}>
          Guided Pathways
        </h2>
        {GUIDED_PATHWAYS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="card-flat"
            style={{
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
            onClick={() => p.nameIds[0] && openNameDetail(p.nameIds[0])}
          >
            <div>
              <div
                className="font-mono-label"
                style={{ fontSize: "0.68rem", color: "var(--crimson-deep)", marginBottom: 4 }}
              >
                {p.rangeLabel}
              </div>
              <div style={{ fontSize: "0.96rem", fontWeight: 700, color: "var(--ink)", marginBottom: 3 }}>
                {lang === "hi" ? p.titleHi : p.titleEn}
              </div>
              <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.82rem", color: "var(--mute)" }}>
                {lang === "hi" ? p.descHi : p.descEn}
              </div>
            </div>
            <ArrowRight size={16} color="var(--gold)" style={{ flexShrink: 0 }} />
          </button>
        ))}
      </section>

      {/* Data / Audio Integration Status & Dedication */}
      <section className="card-tinted" aria-label="Dedication and About">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 10,
            color: "var(--crimson-deep)",
          }}
        >
          <Heart size={16} />
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0 }}>
            Dedication &amp; About
          </h2>
        </div>

        <p
          className={lang === "hi" ? "font-dev" : ""}
          style={{
            fontSize: "0.88rem",
            lineHeight: 1.68,
            color: "var(--ink-2)",
            margin: "0 0 12px",
          }}
        >
          {lang === "hi"
            ? "यह ऐप बिना किसी शुल्क, विज्ञापन या शर्त के माँ श्रीललिता त्रिपुरसुन्दरी के चरणों और साधकों के सेवा-समर्पण हेतु बनाया गया है। अर्थों की प्रेरणा आचार्य भास्करराय के ‘सौभाग्य भास्कर’ से ली गई है।"
            : "Sri Lalita Darshan is offered humbly as a selfless, ad-free devotional sanctuary for seekers everywhere—respectfully grounded in Acharya Bhaskararaya’s timeless commentary, Saubhagya Bhaskara."}
        </p>

        <div
          className="font-mono-label"
          style={{
            fontSize: "0.72rem",
            lineHeight: 1.6,
            color: "var(--mute)",
            paddingTop: 10,
            borderTop: "1px solid var(--hair)",
          }}
        >
          AUDIO SOURCE: 50 real Hindi MP3s (1–50) + Pratah Dhyana MP3 + 5 Dhyana videos (1–5) live
          <br />
          DATA SET: 1,000 / 1,000 Sanskrit names · 183 shlokas · 65 curated bilingual meanings
        </div>
      </section>
    </div>
  );
}
