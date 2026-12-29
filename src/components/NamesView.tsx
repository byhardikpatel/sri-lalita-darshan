"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  Headphones,
  ListPlus,
  Pause,
  Play,
  Search,
  Video,
  X,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, NAMES_META, SHLOKAS_DATA, getNameById, searchNames, useDataReady } from "@/lib/data";
import { hasBundledAudioHi, isCdnConfigured, isVideoAvailableForName } from "@/lib/audio";
import { DownloadButton } from "./DownloadButton";

type ViewMode = "name" | "shloka";
type ExperienceMode = "text" | "audio" | "video";

export function NamesView() {
  const {
    lang,
    lastReadId,
    bookmarks,
    completedIds,
    openNameDetail,
    playNameMeaning,
    playFromHere,
    addToQueue,
    togglePlayPause,
    isPlaying,
    currentTrack,
  } = useSanctuary();

  const dataVer = useDataReady("names");
  const [mode, setMode] = useState<ViewMode>("name");
  const [expMode, setExpMode] = useState<ExperienceMode>("audio");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(50);
  const [sliderVal, setSliderVal] = useState(lastReadId || 1);

  const lastRead = getNameById(lastReadId) ?? NAMES_DATA[0];
  const isLastReadPlaying = currentTrack?.nameId === lastRead.id && isPlaying;
  const sliderName = getNameById(sliderVal);

  const videoCount = useMemo(() => NAMES_DATA.filter((n) => isVideoAvailableForName(n)).length, [dataVer]);

  const filteredNames = useMemo(() => {
    const base = searchNames(query);
    if (expMode === "video") {
      return base.filter((n) => isVideoAvailableForName(n));
    }
    return base;
  }, [query, expMode, dataVer]);

  const filteredShlokas = useMemo(() => {
    const q = query.trim();
    if (!q) return SHLOKAS_DATA;
    if (/^\d+$/.test(q)) {
      const n = Number(q);
      return SHLOKAS_DATA.filter((s) => s.id === n || s.nameIds.includes(n));
    }
    const lower = q.toLowerCase();
    return SHLOKAS_DATA.filter(
      (s) =>
        s.sanskrit.includes(q) ||
        s.iast.toLowerCase().includes(lower) ||
        s.theme.toLowerCase().includes(lower)
    );
  }, [query, dataVer]);

  const shownNames = filteredNames.slice(0, visibleCount);
  const shownShlokas = filteredShlokas.slice(0, Math.max(25, Math.floor(visibleCount / 2)));

  // Submit Search button: exact number (1..1000) or single result opens the Audible Name Player immediately
  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      if (n >= 1 && n <= NAMES_DATA.length) {
        openNameDetail(n, expMode === "video" ? "video" : "audio");
        return;
      }
    }
    if (mode === "name" && filteredNames.length === 1) {
      openNameDetail(filteredNames[0].id, expMode === "video" ? "video" : "audio");
    }
  };

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Section Header with Revered Maa Lalita Darshan Medallion */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="label-pill-shloka" style={{ marginBottom: 8 }}>
            {lang === "hi" ? "आप यहाँ हैं · नाम मार्ग" : "YOU ARE HERE · 1000 NAMES PATH"}
          </div>
          <h1
            className="font-sacred"
            style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
          >
            {lang === "hi" ? "श्रीललिता सहस्रनाम (1,000 नाम)" : "1000 Names"}
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "आचार्य भास्करराय कृत ‘सौभाग्यभास्कर’ से प्रेरित सरल हिंदी अर्थ — नंबर से खोजें या स्लाइडर से चुनें।"
              : `Inspired by Saubhagya Bhaskara — search any of the ${NAMES_META.curatedCount} names or drag the scroller.`}
          </p>
        </div>
        <img
          src="/images/maa-lalita-darshan.webp"
          alt="Maa Lalita Tripurasundari"
          className="tab-darshan-thumb"
        />
      </div>

      {/* Compact Dignified Source & Authorship Note with Clickable Portrait */}
      <div
        style={{
          padding: "11px 14px",
          borderRadius: 14,
          background: "var(--gold-soft)",
          border: "1px solid rgba(223,188,74,0.42)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <p
          className={lang === "hi" ? "font-dev" : ""}
          style={{ fontSize: "0.8rem", lineHeight: 1.55, color: "var(--ink-2)", margin: 0, flex: 1 }}
        >
          {lang === "hi"
            ? "आचार्य भास्करराय के ‘सौभाग्यभास्कर’ भाष्य पर आधारित सभी 1,000 नामों का प्रामाणिक अर्थ मैंने सरल, बोलचाल की हिंदी में लिखा है।"
            : "Rooted in Acharya Bhaskararaya’s Saubhagya Bhaskara, I wrote the authentic meaning of all 1,000 names in simple, everyday Hindi."}{" "}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("sld-open-creator"))}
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
            }}
          >
            — By Hardik Patel
          </button>
        </p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("sld-open-creator"))}
          aria-label="About Hardik Patel"
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            flexShrink: 0,
            borderRadius: 12,
          }}
        >
          <img
            src="/images/hardik-patel.jpg"
            alt="Hardik Patel"
            width={52}
            height={52}
            loading="eager"
            decoding="async"
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              objectFit: "cover",
              objectPosition: "center top",
              border: "1.5px solid var(--gold)",
              background: "var(--surface-soft)",
              display: "block",
            }}
          />
        </button>
      </div>

      {/* Resume Where You Left Off Card (right inside 1000 Names!) */}
      <div
        className="card-flat reveal-on-scroll"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          padding: "14px 16px",
          borderLeft: "4px solid var(--crimson)",
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--crimson-deep)", fontWeight: 700, marginBottom: 2 }}>
            {lang === "hi" ? "जहाँ छोड़ा था वहाँ से आगे सुनें · RESUME" : "RESUME WHERE YOU LEFT OFF"}
          </div>
          <div className="font-sacred" style={{ fontSize: "1.12rem", fontWeight: 700, color: "var(--ink)" }}>
            #{lastRead.id}. {lastRead.sanskrit}{" "}
            <span style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--mute)" }}>({lastRead.iast})</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            id="btn-names-resume-audio"
            className={isLastReadPlaying ? "btn-pause-saffron" : "btn-primary"}
            style={{ padding: "8px 15px", fontSize: "0.8rem" }}
            onClick={() => {
              if (isLastReadPlaying) togglePlayPause();
              else playFromHere(lastRead.id);
            }}
          >
            {isLastReadPlaying ? <Pause size={14} /> : <Play size={13} fill="currentColor" />}
            {isLastReadPlaying ? "Pause" : `Play #${lastRead.id}`}
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: "8px 14px", fontSize: "0.8rem" }}
            onClick={() => openNameDetail(lastRead.id, expMode === "video" ? "video" : "audio")}
          >
            Open
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Real Search Form with Explicit Search Button */}
      <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center" }}>
          <Search size={17} color="var(--mute)" style={{ position: "absolute", left: 14, pointerEvents: "none" }} />
          <input
            id="input-search-names"
            name="searchNames"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="1, 62, कामाक्षी, Kamakshi..."
            aria-label="Search names by exact number, Devanagari, or English"
            style={{
              width: "100%",
              padding: "12px 38px 12px 42px",
              borderRadius: 16,
              border: "1px solid var(--hair-strong)",
              background: "var(--surface-solid)",
              color: "var(--ink)",
              fontSize: "0.94rem",
              fontWeight: 500,
              outline: "none",
              boxShadow: "0 4px 18px -10px rgba(0,0,0,0.08)",
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              style={{
                position: "absolute",
                right: 10,
                background: "var(--surface-soft)",
                border: "none",
                borderRadius: "50%",
                width: 24,
                height: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "var(--mute)",
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button type="submit" id="btn-search-submit" className="btn-primary" style={{ padding: "12px 18px", flexShrink: 0 }}>
          Search
        </button>
      </form>

      {/* Highlighted Quick Scroll to Name Card with Unmistakable Open CTA Button */}
      <div className="quick-scroll-card reveal-on-scroll">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 3 }}>
              {lang === "hi" ? "QUICK SCROLL · स्लाइडर से नाम चुनें" : "QUICK SCROLL · SLIDE TO JUMP"}
            </div>
            <div className="font-sacred" style={{ fontSize: "1.14rem", fontWeight: 700, color: "var(--ink)" }}>
              #{sliderVal} · {sliderName?.sanskrit}
            </div>
          </div>
          <button
            type="button"
            id="btn-jump-slider-name"
            className="btn-primary"
            style={{ padding: "9px 16px", fontSize: "0.82rem", boxShadow: "0 6px 16px -6px rgba(155, 28, 36, 0.35)" }}
            onClick={() => openNameDetail(sliderVal, expMode === "video" ? "video" : "audio")}
          >
            {lang === "hi" ? `नाम #${sliderVal} खोलें` : `Open Name #${sliderVal}`}
            <ArrowRight size={14} />
          </button>
        </div>
        <input
          type="range"
          id="slider-names-jump"
          className="sanctuary-range"
          min={1}
          max={NAMES_DATA.length}
          step={1}
          value={sliderVal}
          onChange={(e) => {
            const val = Number(e.target.value);
            setSliderVal(val);
            setVisibleCount((prev) => Math.max(prev, val + 10));
          }}
          aria-label="Scroll across names 1 to 1000"
        />
        <div className="font-mono-label" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "var(--mute)", marginTop: 6 }}>
          <span>{lang === "hi" ? "#1 श्रीमाता" : "#1 Śrīmātā"}</span>
          <span>#500</span>
          <span>{lang === "hi" ? "#1000 ललिताम्बिका" : "#1000 Lalitāmbikā"}</span>
        </div>
      </div>

      {/* 3 Crystal-Clear Mode Boxes: Text Only | With Audio | With Video (Watch & Listen) */}
      <div className="mode-box-grid reveal-on-scroll" role="radiogroup" aria-label="Choose reading, audio, or video mode">
        <button
          type="button"
          id="btn-exp-text"
          role="radio"
          aria-checked={expMode === "text"}
          className={`mode-box ${expMode === "text" ? "active" : ""}`}
          onClick={() => {
            setExpMode("text");
            setMode("name");
            setVisibleCount(50);
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--crimson-deep)", fontWeight: 700, fontSize: "0.88rem" }}>
            <BookOpen size={16} />
            {lang === "hi" ? "केवल नाम व अर्थ" : "Name Text Only"}
          </div>
          <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.76rem", color: "var(--mute)", lineHeight: 1.45 }}>
            {lang === "hi"
              ? "1,000 शुद्ध संस्कृत नाम और अर्थ शांति से पढ़ें"
              : "Read all 1,000 names & verified meanings peacefully"}
          </div>
        </button>

        <button
          type="button"
          id="btn-exp-audio"
          role="radio"
          aria-checked={expMode === "audio"}
          className={`mode-box ${expMode === "audio" ? "active" : ""}`}
          onClick={() => {
            setExpMode("audio");
            setMode("name");
            setVisibleCount(50);
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--crimson-deep)", fontWeight: 700, fontSize: "0.88rem" }}>
            <Headphones size={16} />
            {lang === "hi" ? "ऑडियो के साथ (1,000)" : "With Audio (1,000)"}
          </div>
          <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.76rem", color: "var(--mute)", lineHeight: 1.45 }}>
            {lang === "hi"
              ? "सभी 1,000 नामों का हिंदी ऑडियो और अर्थ सुनें"
              : "Listen to Hindi audio + read text together"}
          </div>
        </button>

        <button
          type="button"
          id="btn-exp-video"
          role="radio"
          aria-checked={expMode === "video"}
          className={`mode-box ${expMode === "video" ? "active" : ""}`}
          onClick={() => {
            setExpMode("video");
            setMode("name");
            setVisibleCount(50);
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--gold)", fontWeight: 700, fontSize: "0.88rem" }}>
            <Video size={16} />
            {lang === "hi" ? `वीडियो के साथ (${videoCount})` : `With Video (${videoCount})`}
          </div>
          <div className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.76rem", color: "var(--mute)", lineHeight: 1.45 }}>
            {lang === "hi"
              ? "वीडियो देखकर और सुनकर माँ ललिता के नामों का ध्यान करें"
              : "Watch & listen to Maa Lalita’s names via Dhyana videos"}
          </div>
        </button>
      </div>

      {/* Mode Toggle: By Name | By Shloka */}
      <div className="segmented" role="tablist" aria-label="View mode">
        <button
          type="button"
          id="btn-mode-name"
          role="tab"
          aria-selected={mode === "name"}
          className={mode === "name" ? "active" : ""}
          onClick={() => setMode("name")}
        >
          By Name ({filteredNames.length})
        </button>
        <button
          type="button"
          id="btn-mode-shloka"
          role="tab"
          aria-selected={mode === "shloka"}
          className={mode === "shloka" ? "active" : ""}
          onClick={() => setMode("shloka")}
        >
          By Shloka (1–183)
        </button>
      </div>

      {/* Clean Open Editorial List */}
      {mode === "name" ? (
        <div className="editorial-list">
          {filteredNames.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 20px" }}>
              <p style={{ color: "var(--ink)", fontWeight: 700, margin: "0 0 6px" }}>
                {lang === "hi" ? "कोई मिलता-जुलता नाम नहीं मिला" : "No matching name found"}
              </p>
              <p style={{ color: "var(--mute)", fontSize: "0.86rem", margin: 0 }}>
                {lang === "hi"
                  ? "सटीक नंबर (1–1000), हिंदी या अंग्रेज़ी नाम लिखकर खोजें (जैसे: 1, 62, कामाक्षी, Lalita)।"
                  : "Try searching an exact number (1–1000), Devanagari, or English name (e.g., 1, 62, Kamakshi, Lalita)."}
              </p>
            </div>
          ) : (
            <>
              {shownNames.map((n) => {
                const active = currentTrack?.nameId === n.id;
                const rowPlaying = active && isPlaying;
                const bookmarked = bookmarks.includes(n.id);
                const done = completedIds.includes(n.id);
                const hasVid = isVideoAvailableForName(n);
                const hasAud = isCdnConfigured() || hasBundledAudioHi(n.id);
                return (
                  <div
                    key={n.id}
                    className={`editorial-row ${active ? "is-active" : ""}`}
                    role="button"
                    tabIndex={0}
                    id={`name-row-${n.id}`}
                    onClick={() => openNameDetail(n.id, expMode === "video" && hasVid ? "video" : "audio")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openNameDetail(n.id, expMode === "video" && hasVid ? "video" : "audio");
                      }
                    }}
                  >
                    <div className="name-index">{n.id}</div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span
                          className="font-sacred verse-ink"
                          style={{ fontSize: "1.3rem", lineHeight: 1.38, wordBreak: "break-word" }}
                        >
                          {n.sanskrit}
                        </span>
                        {expMode !== "text" && hasVid ? (
                          <span
                            className="font-mono-label"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: "0.64rem",
                              padding: "2px 8px",
                              borderRadius: 999,
                              background: "var(--gold-soft)",
                              color: "var(--gold)",
                              fontWeight: 700,
                            }}
                          >
                            <Video size={10} />
                            Watch Video
                          </span>
                        ) : expMode !== "text" && hasAud ? (
                          <span
                            className="font-mono-label"
                            style={{
                              fontSize: "0.64rem",
                              padding: "2px 8px",
                              borderRadius: 999,
                              background: "var(--crimson-soft)",
                              color: "var(--crimson-deep)",
                              fontWeight: 700,
                            }}
                          >
                            Only Audio
                          </span>
                        ) : null}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--gold)", fontWeight: 600, marginBottom: 5 }}>
                        {n.iast} · Shloka {n.shlokaId}
                      </div>
                      <div
                        className={lang === "hi" ? "font-dev" : ""}
                        style={{ fontSize: "0.9rem", color: "var(--ink-2)", lineHeight: 1.62, fontWeight: 500 }}
                      >
                        {lang === "hi" ? n.hindiMeaning : n.englishMeaning}
                      </div>
                    </div>

                    {expMode !== "text" && (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          {hasAud && (
                            <DownloadButton
                              url={n.audio.hi}
                              filename={`Sri_Lalita_Name_${String(n.id).padStart(4, "0")}.mp3`}
                              ariaLabel="Download Audio"
                              variant="icon"
                              kind="audio"
                            />
                          )}
                          {expMode === "video" && hasVid ? (
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 38, height: 38, borderColor: "var(--gold)", color: "var(--gold)" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                openNameDetail(n.id, "video");
                              }}
                              aria-label={`Watch & listen to video for name ${n.id}`}
                            >
                              <Video size={16} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={`icon-btn ${rowPlaying ? "is-playing-saffron" : ""}`}
                              style={{ width: 38, height: 38 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (rowPlaying) togglePlayPause();
                                else playNameMeaning(n.id);
                              }}
                              aria-label={rowPlaying ? `Pause audio for name ${n.id}` : `Play audio for name ${n.id}`}
                            >
                              {rowPlaying ? <Pause size={16} /> : <Play size={15} fill="currentColor" style={{ marginLeft: 1 }} />}
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 30, height: 30, border: "none", background: "transparent" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToQueue(n.id);
                          }}
                          aria-label={`Add name ${n.id} to Up Next Queue`}
                          title="Add to Up Next"
                        >
                          <ListPlus size={14} />
                        </button>
                        <div style={{ display: "flex", gap: 4 }}>
                          {bookmarked && <Bookmark size={12} fill="var(--gold)" color="var(--gold)" />}
                          {done && <Check size={12} color="var(--crimson-deep)" />}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {visibleCount < filteredNames.length && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ alignSelf: "center", marginTop: 18 }}
                  onClick={() => setVisibleCount((c) => c + 100)}
                >
                  {lang === "hi"
                    ? `और नाम देखें (${shownNames.length} / ${filteredNames.length})`
                    : `Load more names (${shownNames.length} of ${filteredNames.length})`}
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="editorial-list" style={{ gap: 16 }}>
          {shownShlokas.map((s) => (
            <div key={s.id} className="shloka-panel reveal-on-scroll" id={`shloka-card-${s.id}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", marginBottom: 10 }}>
                <span className="label-pill-shloka" style={{ marginBottom: 0 }}>
                  SHLOKA {s.id}
                </span>
                <span style={{ fontSize: "0.78rem", color: "var(--mute)", fontWeight: 600 }}>{s.theme}</span>
              </div>

              <p className="font-shloka-serif verse-ink" style={{ whiteSpace: "pre-line", fontSize: "1.3rem", lineHeight: 2.1, margin: "0 0 10px", fontWeight: 700 }}>
                {s.sanskrit}
              </p>
              <p style={{ whiteSpace: "pre-line", fontSize: "0.84rem", lineHeight: 1.65, color: "var(--mute)", fontStyle: "italic", margin: s.nameIds.length > 0 ? "0 0 14px" : 0 }}>
                {s.iast}
              </p>

              {s.nameIds.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {s.nameIds.map((nid) => {
                    const nm = getNameById(nid);
                    if (!nm) return null;
                    return (
                      <button
                        key={nid}
                        type="button"
                        className="shloka-token-btn font-dev"
                        onClick={() => openNameDetail(nid, expMode === "video" ? "video" : "audio")}
                      >
                        <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700 }}>
                          {nid}
                        </span>
                        <span>{nm.sanskrit}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {shownShlokas.length < filteredShlokas.length && (
            <button
              type="button"
              className="btn-secondary"
              style={{ alignSelf: "center", marginTop: 18 }}
              onClick={() => setVisibleCount((c) => c + 100)}
            >
              {lang === "hi"
                ? `और श्लोक देखें (${shownShlokas.length} / ${filteredShlokas.length})`
                : `Load more shlokas (${shownShlokas.length} of ${filteredShlokas.length})`}
            </button>
          )}
        </div>
      )}

      {/* Concise Lineage & Author Credit Footer (clean, non-distracting placement at bottom) */}
      <footer className="credit-footer-card" aria-label="Scriptural source and author note">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="font-mono-label" style={{ fontSize: "0.64rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 3 }}>
            {lang === "hi" ? "भाव-निवेदन · SAUBHAGYA BHASKARA" : "LINEAGE NOTE · SAUBHAGYA BHASKARA"}
          </div>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", lineHeight: 1.62, margin: 0 }}>
            {lang === "hi"
              ? "सभी 1,000 नामों का प्रामाणिक अर्थ आचार्य भास्करराय के ‘सौभाग्यभास्कर’ से लिया गया है—मूल अर्थ बिना बदले, मैंने इसे सरल बोलचाल की हिंदी में लिखा है।"
              : "The authentic meaning of all 1,000 names is drawn from Acharya Bhaskararaya’s Saubhagya Bhaskara—preserving the true meaning in simple, everyday Hindi."}{" "}
            <strong style={{ color: "var(--ink)", whiteSpace: "nowrap" }}>— By Hardik Patel</strong>
          </p>
        </div>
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
            boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
          }}
        />
      </footer>
    </div>
  );
}
