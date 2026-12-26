"use client";

import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Cloud,
  CloudOff,
  Flame,
  Heart,
  ListMusic,
  LogOut,
  Play,
  Plus,
  StickyNote,
  Trash2,
  Type,
} from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { GUIDED_PATHWAYS, NAMES_DATA, getNameById } from "@/lib/data";
import { isCdnConfigured, isVideoAvailableForName } from "@/lib/audio";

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
    setAboutOpen,
    firebaseReady,
    cloudUser,
    cloudSyncStatus,
    signInForSync,
    signOutForSync,
  } = useSanctuary();

  const [newPlaylistName, setNewPlaylistName] = useState("");

  const totalGoal = 1000;
  const completedCount = completedIds.length;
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

  const videoCount = NAMES_DATA.filter((n) => isVideoAvailableForName(n)).length;

  const handleCreatePlaylist = (e: FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const seedIds = bookmarks.length > 0 ? bookmarks : [1, 2, 3, 4, 5];
    createPlaylist(newPlaylistName, seedIds);
    setNewPlaylistName("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
          {lang === "hi" ? "आप यहाँ हैं · आपकी यात्रा" : "YOU ARE HERE · PROGRESS & SETTINGS"}
        </div>
        <h1 className="font-sacred" style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}>
          Progress
        </h1>
        <p style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0 }}>
          100% open &amp; private on your device · Optional cloud sync only if you choose
        </p>
      </div>

      {/* Progress Ring + Gentle Streak Card */}
      <section
        className="card"
        style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}
        aria-label="1000-name journey progress"
      >
        <div style={{ position: "relative", width: 138, height: 138, flexShrink: 0 }}>
          <svg width="138" height="138" viewBox="0 0 138 138">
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
            <div className="font-mono-label" style={{ fontSize: "1.35rem", fontWeight: 500, color: "var(--ink)" }}>
              {completedCount}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--mute)" }}>of 1,000</div>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
            <h2 style={{ fontSize: "1.08rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
              Your Sadhana Journey
            </h2>
            {streakDays > 0 && (
              <span
                className="font-mono-label"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: "0.72rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "var(--gold-soft)",
                  color: "var(--gold)",
                  fontWeight: 700,
                }}
              >
                <Flame size={12} />
                {streakDays}d gentle rhythm
              </span>
            )}
          </div>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.88rem", color: "var(--ink-2)", lineHeight: 1.62, margin: "0 0 12px" }}>
            {lang === "hi"
              ? "जल्दबाज़ी नहीं—प्रतिदिन केवल कुछ नाम प्रेम और मौन के साथ सुनना ही पर्याप्त है।"
              : "No rush or pressure—simply lingering with a few names each morning is enough."}
          </p>
          <div className="font-mono-label" style={{ fontSize: "0.72rem", color: "var(--mute)" }}>
            {bookmarks.length} bookmarks · {notedEntries.length} notes · 1,000 / 1,000 verified meanings
          </div>
        </div>
      </section>

      {/* Optional Cross-Device Cloud Sync (Firestore — NEVER required!) */}
      <section className="card-flat" aria-label="Optional Cross-Device Sync">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 210 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.9rem", fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
              {cloudUser ? <Cloud size={16} color="var(--gold)" /> : <CloudOff size={16} color="var(--mute)" />}
              Optional Cross-Device Sync
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.82rem", color: "var(--mute)", margin: 0, lineHeight: 1.55 }}>
              {cloudUser
                ? `Synced as ${cloudUser.email || cloudUser.displayName || "Google Account"} (${cloudSyncStatus}). Bookmarks, progress, notes & playlists stay backed up.`
                : lang === "hi"
                ? "लॉगिन बिल्कुल अनिवार्य नहीं है। केवल यदि आप अपने बुकमार्क, प्रोग्रेस, नोट्स और प्लेलिस्ट दूसरे फ़ोन पर सिंक करना चाहें तो Google से जुड़ सकते हैं।"
                : "Sign-in is never required. Connect Google only if you want your bookmarks, progress, notes & playlists synced across devices."}
            </p>
          </div>

          {firebaseReady ? (
            cloudUser ? (
              <button type="button" id="btn-sync-signout" className="btn-secondary" onClick={signOutForSync} style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
                <LogOut size={14} />
                Sign Out
              </button>
            ) : (
              <button type="button" id="btn-sync-signin" className="btn-secondary" onClick={signInForSync} style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
                <Cloud size={14} />
                Optional Google Sync
              </button>
            )
          ) : (
            <span className="font-mono-label" style={{ fontSize: "0.7rem", color: "var(--mute)" }}>
              Local-only mode
            </span>
          )}
        </div>
      </section>

      {/* Reading Font Size */}
      <section className="card-flat" aria-label="Reading Comfort">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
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

      {/* Custom Playlists */}
      <section className="card" aria-label="Custom Playlists">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <ListMusic size={16} color="var(--crimson-deep)" />
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0 }}>Custom Playlists</h2>
        </div>

        <form onSubmit={handleCreatePlaylist} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            id="input-new-playlist-name"
            name="newPlaylistName"
            type="text"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            placeholder="New playlist from bookmarks..."
            style={{
              flex: 1,
              padding: "9px 12px",
              borderRadius: 12,
              border: "1px solid var(--hair-strong)",
              background: "var(--surface-solid)",
              color: "var(--ink)",
              fontSize: "0.86rem",
            }}
          />
          <button type="submit" className="btn-secondary" style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
            <Plus size={14} />
            Create
          </button>
        </form>

        {customPlaylists.length === 0 ? (
          <p style={{ fontSize: "0.84rem", color: "var(--mute)", margin: 0 }}>
            Save your bookmarked names as a reusable morning or evening playlist.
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
                    {pl.nameIds.length} chapters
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
                    Play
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
      <section className="card" aria-label="Bookmarks">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Bookmark size={16} color="var(--gold)" fill="var(--gold)" />
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0 }}>Bookmarks</h2>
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

      {/* Personal Chapter Notes */}
      {notedEntries.length > 0 && (
        <section className="card" aria-label="Personal Notes">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <StickyNote size={16} color="var(--gold)" />
            <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0 }}>Personal Notes ({notedEntries.length})</h2>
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
      <section className="card-tinted" aria-label="Dedication and About">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10, color: "var(--crimson-deep)", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Heart size={16} />
            <h2 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0 }}>Dedication &amp; About</h2>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: "6px 12px", fontSize: "0.76rem" }}
            onClick={() => setAboutOpen(true)}
          >
            {lang === "hi" ? "गुरु-वन्दना एवं परिचय →" : "Full Dedication & Maker →"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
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
              ? "आचार्य भास्करराय के ‘सौभाग्यभास्कर’ से प्रेरित — मूल अर्थ वही रखते हुए सरल, रोज़मर्रा की बोलचाल की हिंदी में भावपूर्वक लिखा गया।"
              : "Inspired by Acharya Bhaskararaya’s Saubhagya Bhaskara—preserving the authentic meaning in simple, everyday Hindi."}{" "}
            <strong style={{ color: "var(--ink)", whiteSpace: "nowrap" }}>— By Hardik Patel</strong>
          </p>
        </div>

        <div
          className="font-mono-label"
          style={{ fontSize: "0.72rem", lineHeight: 1.6, color: "var(--mute)", paddingTop: 10, borderTop: "1px solid var(--hair)" }}
        >
          MEDIA CDN: {isCdnConfigured() ? "Cloudflare R2 ($0 egress) · 1,000 Hindi MP3s + Pratah Dhyana" : "Local sample bundle"}
          {videoCount > 0 ? ` · ${videoCount} Dhyana Videos` : ""}
          <br />
          DATA SET: 1,000 / 1,000 verified bilingual meanings · 183 shlokas · 24 Lahari dialogues · 6 prayers
        </div>
      </section>
    </div>
  );
}
