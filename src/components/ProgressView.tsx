"use client";

import { FormEvent, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Bookmark,
  Flame,
  Heart,
  ListMusic,
  Play,
  Plus,
  StickyNote,
  Trash2,
  Type,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { GUIDED_PATHWAYS, getNameById, useDataReady } from "@/lib/data";
import { NAVAVARANA_STEPS, getIlluminatedAvaranaCount } from "@/data/navavarana";
import { OptionalSyncCard } from "./OptionalSyncCard";

const SriChakraAmbient = dynamic(
  () => import("./SriChakraAmbient").then((m) => m.SriChakraAmbient),
  { ssr: false }
);

export function ProgressView() {
  const {
    lang,
    completedIds,
    bookmarks,
    notes,
    streakDays,
    customPlaylists,
    createPlaylist,
    deletePlaylist,
    playPlaylist,
    openNameDetail,
    fontScale,
    setFontScale,
    setActiveTab,
  } = useSanctuary();

  useDataReady("names");
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const totalGoal = 1000;
  const completedCount = completedIds.length;
  const litAvaranas = getIlluminatedAvaranaCount(completedCount);
  const nextMilestoneStep = NAVAVARANA_STEPS.find((s) => s.id === litAvaranas + 1);
  const pct = Math.min(100, (completedCount / totalGoal) * 100);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const bookmarkedItems = bookmarks
    .map((id) => getNameById(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const notedEntries = Object.entries(notes)
    .map(([idStr, text]) => ({ item: getNameById(Number(idStr)), text }))
    .filter((x): x is { item: NonNullable<typeof x.item>; text: string } => Boolean(x.item && x.text.trim()));

  const handleCreatePlaylist = (e: FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const seedIds = bookmarks.length > 0 ? bookmarks : [1, 2, 3, 4, 5];
    createPlaylist(newPlaylistName, seedIds);
    setNewPlaylistName("");
  };

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
            {lang === "hi" ? "आपकी साधना यात्रा व सेटिंग्स" : "PROGRESS & SETTINGS"}
          </div>
          <h1 className="font-sacred" style={{ fontSize: "1.95rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}>
            {lang === "hi" ? "आपकी प्रोग्रेस" : "Your Progress"}
          </h1>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "100% खुला व निजी — सारा डेटा आपके फ़ोन में सुरक्षित है, चाहें तो Google से सिंक करें।"
              : "100% open & private on your device · Optional cloud sync only if you choose."}
          </p>
        </div>
        <img
          src="/images/sri-chakra-authentic.jpg"
          alt="Authentic Sri Chakra"
          className="tab-darshan-thumb"
        />
      </div>

      {/* Progress Ring + Gentle Streak Card */}
      <section
        className="card reveal-on-scroll"
        style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}
        aria-label={lang === "hi" ? "1000 नामों की यात्रा" : "1000-name journey progress"}
      >
        <div style={{ position: "relative", width: 132, height: 132, flexShrink: 0 }}>
          <svg width="132" height="132" viewBox="0 0 138 138">
            <circle cx="69" cy="69" r={radius} fill="none" stroke="var(--surface-soft)" strokeWidth="10" />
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
            <div className="font-mono-label" style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--ink)" }}>
              {completedCount}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--mute)" }}>
              {lang === "hi" ? "1,000 में से" : "of 1,000"}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
            <h2 className="font-sacred" style={{ fontSize: "1.14rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
              {lang === "hi" ? "आपकी साधना यात्रा" : "Your Sadhana Journey"}
            </h2>
            {streakDays > 0 && (
              <span
                className="font-mono-label"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: "0.72rem",
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: "var(--gold-soft)",
                  color: "var(--gold)",
                  fontWeight: 700,
                }}
              >
                <Flame size={12} />
                {lang === "hi" ? `${streakDays} दिन का शांत क्रम` : `${streakDays}d gentle rhythm`}
              </span>
            )}
          </div>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.88rem", color: "var(--ink-2)", lineHeight: 1.62, margin: "0 0 12px" }}>
            {lang === "hi"
              ? "जल्दबाज़ी नहीं—प्रतिदिन केवल कुछ नाम प्रेम और मौन के साथ सुनना ही पर्याप्त है।"
              : "No rush or pressure—simply lingering with a few names each morning is enough."}
          </p>
          <div className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
            {lang === "hi"
              ? `${bookmarks.length} बुकमार्क · ${notedEntries.length} नोट्स · 1,000 / 1,000 शुद्ध अर्थ`
              : `${bookmarks.length} bookmarks · ${notedEntries.length} notes · 1,000 / 1,000 verified meanings`}
          </div>
        </div>
      </section>

      {/* Navavarana Progress Illumination: Rings light up inward Bhupura (1) -> Bindu (9) */}
      <section
        id="progress-navavarana-card"
        className="card"
        aria-label={lang === "hi" ? "नवावरण साधना प्रकाश" : "Navavarana Progress Illumination"}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              width: 176,
              maxWidth: "100%",
              flexShrink: 0,
              margin: "0 auto",
              padding: 10,
              borderRadius: 18,
              background: "var(--surface-soft)",
              border: "1px solid var(--hair-strong)",
            }}
          >
            <SriChakraAmbient
              mode="explorer"
              illuminatedUpTo={litAvaranas}
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--gold-text)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>
              {lang === "hi" ? `नवावरण प्रकाश · ${litAvaranas} / 9 आवरण` : `NAVAVARANA ILLUMINATION · ${litAvaranas} / 9 RINGS`}
            </div>
            <h2 className="font-sacred" style={{ fontSize: "1.18rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)" }}>
              {lang === "hi" ? "भूपुर (द्वार) से बिन्दु तक यात्रा" : "Journey Inward: Bhupura to Bindu"}
            </h2>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--ink-2)", lineHeight: 1.58, margin: "0 0 12px" }}>
              {nextMilestoneStep
                ? lang === "hi"
                  ? `अगला आवरण (${nextMilestoneStep.id}. ${nextMilestoneStep.chakraHi}) ${nextMilestoneStep.milestoneNames} पूर्ण नामों पर प्रकाशित होगा।`
                  : `Next enclosure (${nextMilestoneStep.id}. ${nextMilestoneStep.chakraRoman}) illuminates at ${nextMilestoneStep.milestoneNames} completed names.`
                : lang === "hi"
                ? "सभी 9 आवरण — भूपुर से परम बिन्दु तक — प्रकाशित हो चुके हैं।"
                : "All 9 enclosures—from outer Bhupura to central Bindu—are illuminated."}
            </p>

            {/* 1..9 Ring Milestone Chips */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {NAVAVARANA_STEPS.map((st) => {
                const isLit = st.id <= litAvaranas;
                return (
                  <span
                    key={st.id}
                    className="font-mono-label"
                    title={lang === "hi" ? `${st.chakraHi} (${st.milestoneNames} नाम)` : `${st.chakraRoman} (${st.milestoneNames} names)`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: 30,
                      height: 26,
                      padding: "0 8px",
                      borderRadius: 999,
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      background: isLit ? "var(--gold-soft)" : "var(--surface-soft)",
                      color: isLit ? "var(--ink)" : "var(--mute)",
                      border: isLit ? "1px solid var(--gold)" : "1px solid var(--hair)",
                    }}
                  >
                    {st.id}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Serene Optional Cross-Device Cloud Sync (Firestore — NEVER required!) */}
      <OptionalSyncCard />

      {/* Reading Font Size */}
      <section className="card-flat" aria-label={lang === "hi" ? "अक्षरों का आकार" : "Reading Comfort"}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.9rem", fontWeight: 700, color: "var(--ink)" }}>
            <Type size={16} color="var(--crimson-deep)" />
            {lang === "hi" ? "श्लोक व पाठ का आकार" : "Scriptural Text Size"}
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

      {/* Custom Playlists */}
      <section className="card" aria-label={lang === "hi" ? "अपनी प्लेलिस्ट" : "Custom Playlists"}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <ListMusic size={16} color="var(--crimson-deep)" />
          <h2 className="font-sacred" style={{ fontSize: "1.08rem", fontWeight: 700, margin: 0 }}>
            {lang === "hi" ? "अपनी प्लेलिस्ट बनाएँ" : "Custom Playlists"}
          </h2>
        </div>

        <form onSubmit={handleCreatePlaylist} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            id="input-new-playlist-name"
            name="newPlaylistName"
            type="text"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            placeholder={lang === "hi" ? "नई प्लेलिस्ट का नाम लिखें..." : "New playlist from bookmarks..."}
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid var(--hair-strong)",
              background: "var(--surface-solid)",
              color: "var(--ink)",
              fontSize: "0.86rem",
            }}
          />
          <button type="submit" className="btn-secondary" style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
            <Plus size={14} />
            {lang === "hi" ? "बनाएँ" : "Create"}
          </button>
        </form>

        {customPlaylists.length === 0 ? (
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "अपने पसंदीदा बुकमार्क नामों से सुबह या शाम की अपनी प्लेलिस्ट सेव करें।"
              : "Save your bookmarked names as a reusable morning or evening playlist."}
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {customPlaylists.map((pl) => (
              <div
                key={pl.id}
                className="name-row"
                style={{ padding: "10px 14px", alignItems: "center", justifyContent: "space-between", display: "flex", gap: 10 }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "var(--ink)" }}>{pl.name}</div>
                  <div className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
                    {lang === "hi" ? `${pl.nameIds.length} नाम` : `${pl.nameIds.length} chapters`}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                    onClick={() => playPlaylist(pl.nameIds)}
                  >
                    <Play size={12} fill="currentColor" />
                    {lang === "hi" ? "सुनें" : "Play"}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 32, height: 32 }}
                    onClick={() => deletePlaylist(pl.id)}
                    aria-label={`Delete playlist ${pl.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarks */}
      <section className="card" aria-label={lang === "hi" ? "बुकमार्क किए गए नाम" : "Bookmarks"}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Bookmark size={16} color="var(--gold)" fill="var(--gold)" />
          <h2 className="font-sacred" style={{ fontSize: "1.08rem", fontWeight: 700, margin: 0 }}>
            {lang === "hi" ? "बुकमार्क किए गए नाम" : "Bookmarks"}
          </h2>
        </div>

        {bookmarkedItems.length === 0 ? (
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "किसी भी नाम पर बुकमार्क आइकन दबाकर उसे रोज़ के मनन के लिए यहाँ सेव करें।"
              : "Tap the bookmark icon on any name to keep it close for daily reflection."}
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

      {/* Personal Chapter Notes */}
      {notedEntries.length > 0 && (
        <section className="card" aria-label={lang === "hi" ? "व्यक्तिगत नोट्स" : "Personal Notes"}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <StickyNote size={16} color="var(--gold)" />
            <h2 className="font-sacred" style={{ fontSize: "1.08rem", fontWeight: 700, margin: 0 }}>
              {lang === "hi" ? `व्यक्तिगत नोट्स (${notedEntries.length})` : `Personal Notes (${notedEntries.length})`}
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {notedEntries.map(({ item, text }) => (
              <button
                key={item.id}
                type="button"
                className="card-flat"
                style={{ textAlign: "left", cursor: "pointer", padding: "12px 14px" }}
                onClick={() => openNameDetail(item.id)}
              >
                <div className="font-sacred" style={{ fontSize: "1rem", fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
                  #{item.id}. {item.sanskrit}
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--ink-2)", lineHeight: 1.55 }}>{text}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Guided Pathways */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }} aria-label={lang === "hi" ? "चुने हुए ध्यान मार्ग" : "Guided Pathways"}>
        <h2 className="font-sacred" style={{ fontSize: "1.08rem", fontWeight: 700, margin: "0 0 2px", color: "var(--ink)" }}>
          {lang === "hi" ? "चुने हुए ध्यान मार्ग" : "Guided Pathways"}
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
              <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--crimson-deep)", marginBottom: 4 }}>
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
      <section className="card-tinted" aria-label={lang === "hi" ? "समर्पण एवं परिचय" : "Dedication and About"}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10, color: "var(--crimson-deep)", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Heart size={16} />
            <h2 className="font-sacred" style={{ fontSize: "1.08rem", fontWeight: 700, margin: 0 }}>
              {lang === "hi" ? "समर्पण एवं परिचय" : "Dedication & About"}
            </h2>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: "6px 12px", fontSize: "0.76rem" }}
            onClick={() => setActiveTab("about")}
          >
            {lang === "hi" ? "गुरु-वन्दना एवं परिचय →" : "Full Dedication & Maker →"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img
            src="/images/hardik-patel.jpg"
            alt="Hardik Patel"
            width={52}
            height={52}
            loading="lazy"
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid var(--gold)",
              flexShrink: 0,
            }}
          />
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", lineHeight: 1.62, color: "var(--ink-2)", margin: 0 }}>
            {lang === "hi"
              ? "सभी 1,000 नामों का प्रामाणिक अर्थ आचार्य भास्करराय के ‘सौभाग्यभास्कर’ से लिया गया है—मूल अर्थ बिना बदले सरल बोलचाल की हिंदी में लिखा गया।"
              : "The authentic meaning of all 1,000 names is drawn from Acharya Bhaskararaya’s Saubhagya Bhaskara—written in simple, everyday Hindi."}{" "}
            <strong style={{ color: "var(--ink)", whiteSpace: "nowrap" }}>— By Hardik Patel</strong>
          </p>
        </div>
      </section>
    </div>
  );
}
