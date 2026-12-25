"use client";

import { FormEvent, useMemo, useState } from "react";
import { Bookmark, Check, ListPlus, Pause, Play, Search, Video, X } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { NAMES_DATA, NAMES_META, SHLOKAS_DATA, getNameById, searchNames } from "@/lib/data";
import { hasBundledAudioHi, isCdnConfigured, isVideoAvailableForName } from "@/lib/audio";

type ViewMode = "name" | "shloka";

export function NamesView() {
  const {
    lang,
    bookmarks,
    completedIds,
    openNameDetail,
    playNameMeaning,
    addToQueue,
    togglePlayPause,
    isPlaying,
    currentTrack,
  } = useSanctuary();

  const [mode, setMode] = useState<ViewMode>("name");
  const [query, setQuery] = useState("");
  const [activeChip, setActiveChip] = useState("all");
  const [visibleCount, setVisibleCount] = useState(50);
  const [sliderVal, setSliderVal] = useState(1);

  const videoCount = useMemo(() => NAMES_DATA.filter((n) => isVideoAvailableForName(n)).length, []);

  const quickChips = useMemo(
    () => [
      { id: "all", label: "All (1–1000)", query: "" },
      ...(videoCount > 0 ? [{ id: "videos", label: `Videos (${videoCount})`, query: "__videos__" }] : []),
      { id: "kamakshi", label: "Kamakshi (62)", query: "62" },
      { id: "brahma", label: "Name 100", query: "100" },
      { id: "tripura", label: "Name 500", query: "500" },
      { id: "lalita", label: "Lalita (1000)", query: "1000" },
    ],
    [videoCount]
  );

  const filteredNames = useMemo(() => {
    if (query === "__videos__") {
      return NAMES_DATA.filter((n) => isVideoAvailableForName(n));
    }
    return searchNames(query);
  }, [query]);

  const filteredShlokas = useMemo(() => {
    const q = query.trim();
    if (!q || q === "__videos__") return SHLOKAS_DATA;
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
  }, [query]);

  const shownNames = filteredNames.slice(0, visibleCount);
  const shownShlokas = filteredShlokas.slice(0, Math.max(25, Math.floor(visibleCount / 2)));

  // Submit Search button: exact number (1..1000) or single result opens the Audible Name Player immediately
  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      if (n >= 1 && n <= NAMES_DATA.length) {
        openNameDetail(n);
        return;
      }
    }
    if (mode === "name" && filteredNames.length === 1) {
      openNameDetail(filteredNames[0].id);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Section Header */}
      <div>
        <div className="label-pill-shloka" style={{ marginBottom: 8 }}>
          {lang === "hi" ? "आप यहाँ हैं · नाम मार्ग" : "YOU ARE HERE · 1000 NAMES PATH"}
        </div>
        <h1
          className="font-sacred"
          style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}
        >
          1000 Names
        </h1>
        <p style={{ fontSize: "0.88rem", color: "var(--mute)", margin: 0 }}>
          {lang === "hi"
            ? "नंबर लिखकर Search दबाएँ या नीचे स्लाइडर से सीधे किसी भी नाम (1–1000) पर जाएँ।"
            : `Search an exact number or drag the scroller to jump smoothly across all ${NAMES_META.curatedCount} names.`}
        </p>
      </div>

      {/* Real Search Form with Explicit Search Button */}
      <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center" }}>
          <Search size={17} color="var(--mute)" style={{ position: "absolute", left: 14, pointerEvents: "none" }} />
          <input
            id="input-search-names"
            type="search"
            value={query.startsWith("__") ? "" : query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveChip("");
            }}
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
          {query && !query.startsWith("__") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveChip("all");
              }}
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

      {/* Smooth 1–1000 Name Scroller Bar */}
      <div className="card-tinted" style={{ padding: "14px 16px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            marginBottom: 8,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--ink)" }}>
            Quick Scroll to Name #{sliderVal}
          </span>
          <button
            type="button"
            id="btn-jump-slider-name"
            className="btn-ghost"
            style={{ padding: "4px 10px", fontSize: "0.8rem" }}
            onClick={() => openNameDetail(sliderVal)}
          >
            Open #{sliderVal} ({getNameById(sliderVal)?.sanskrit})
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
          By Name (1–1000)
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

      {/* Quick Jump Chips */}
      <div className="no-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
        {quickChips.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip ${activeChip === c.id ? "active" : ""}`}
            onClick={() => {
              setQuery(c.query);
              setActiveChip(c.id);
              setMode("name");
              setVisibleCount(50);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Clean Open Editorial List */}
      {mode === "name" ? (
        <div className="editorial-list">
          {filteredNames.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 20px" }}>
              <p style={{ color: "var(--ink)", fontWeight: 700, margin: "0 0 6px" }}>No matching name found</p>
              <p style={{ color: "var(--mute)", fontSize: "0.86rem", margin: 0 }}>
                Try searching an exact number (1–1000), Devanagari, or English name (e.g., 1, 62, Kamakshi, Lalita).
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
                    onClick={() => openNameDetail(n.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openNameDetail(n.id);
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
                        {hasVid ? (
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
                            Video
                          </span>
                        ) : hasAud ? (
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
                            Audio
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

                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        className={`icon-btn ${rowPlaying ? "is-playing-saffron" : ""}`}
                        style={{ width: 38, height: 38 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (rowPlaying) togglePlayPause();
                          else playNameMeaning(n.id);
                        }}
                        aria-label={rowPlaying ? `Pause audio for name ${n.id}` : `Play Name + Meaning for name ${n.id}`}
                      >
                        {rowPlaying ? <Pause size={16} /> : <Play size={15} fill="currentColor" style={{ marginLeft: 1 }} />}
                      </button>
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
                  Load more names ({shownNames.length} of {filteredNames.length})
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="editorial-list" style={{ gap: 16 }}>
          {shownShlokas.map((s) => (
            <div key={s.id} className="shloka-panel" id={`shloka-card-${s.id}`}>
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
                      <button key={nid} type="button" className="shloka-token-btn font-dev" onClick={() => openNameDetail(nid)}>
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
              Load more shlokas ({shownShlokas.length} of {filteredShlokas.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
