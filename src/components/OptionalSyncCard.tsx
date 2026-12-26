"use client";

import { CheckCircle2, Cloud, Lock, LogOut, ShieldCheck, Smartphone } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";

interface OptionalSyncCardProps {
  compact?: boolean;
}

function GoogleLogo() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.27a12 12 0 0 0 0 10.76l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.09c.95-2.84 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function OptionalSyncCard({ compact = false }: OptionalSyncCardProps) {
  const {
    lang,
    firebaseReady,
    cloudUser,
    cloudSyncStatus,
    signInForSync,
    signOutForSync,
  } = useSanctuary();

  const statusText =
    cloudSyncStatus === "syncing"
      ? lang === "hi"
        ? "सिंक हो रहा है..."
        : "Syncing..."
      : cloudSyncStatus === "synced"
      ? lang === "hi"
        ? "सुरक्षित सिंक हो गया ✓"
        : "Synced safely ✓"
      : cloudSyncStatus === "error"
      ? lang === "hi"
        ? "पुनः प्रयास करें"
        : "Retry sync"
      : lang === "hi"
      ? "जुड़ा हुआ"
      : "Connected";

  const userInitial = (cloudUser?.displayName || cloudUser?.email || "S").charAt(0).toUpperCase();

  return (
    <section
      className="sync-card-premium"
      aria-label={lang === "hi" ? "वैकल्पिक प्रोग्रेस सेव और सिंक" : "Optional Progress Sync"}
      style={compact ? { padding: "16px 18px" } : undefined}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <Cloud size={17} color="var(--gold)" />
          <h2 className="font-sacred" style={{ fontSize: compact ? "1.06rem" : "1.14rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
            {cloudUser
              ? lang === "hi"
                ? "आपकी साधना सुरक्षित सिंक है"
                : "Your Sadhana Is Synced"
              : lang === "hi"
              ? "अपना प्रोग्रेस सेव करें (वैकल्पिक)"
              : "Save Your Progress (Optional)"}
          </h2>
        </div>

        <span
          className="font-mono-label"
          style={{
            fontSize: "0.66rem",
            padding: "3px 9px",
            borderRadius: 999,
            background: cloudUser ? "var(--gold-soft)" : "var(--surface-soft)",
            color: cloudUser ? "var(--gold)" : "var(--mute)",
            fontWeight: 700,
          }}
        >
          {cloudUser
            ? statusText
            : lang === "hi"
            ? "लॉगिन अनिवार्य नहीं"
            : "NO LOGIN REQUIRED"}
        </span>
      </div>

      {cloudUser ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 12,
            padding: "12px 14px",
            borderRadius: 14,
            background: "var(--surface-solid)",
            border: "1px solid var(--hair)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "var(--crimson)",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.95rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {userInitial}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {cloudUser.displayName || (lang === "hi" ? "साधक खाता" : "Devotee Account")}
              </div>
              <div style={{ fontSize: "0.76rem", color: "var(--mute)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {cloudUser.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            id="btn-sync-signout"
            className="btn-secondary"
            onClick={signOutForSync}
            style={{ padding: "8px 14px", fontSize: "0.8rem" }}
          >
            <LogOut size={14} />
            {lang === "hi" ? "लॉग आउट" : "Sign Out"}
          </button>
        </div>
      ) : (
        <>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--ink-2)", margin: "0 0 2px", lineHeight: 1.6 }}>
            {lang === "hi"
              ? "बिना लॉगिन के सब कुछ मुफ़्त सुनें और पढ़ें। यदि आप अपने बुकमार्क, सुने हुए नाम, नोट्स और प्लेलिस्ट नए फ़ोन पर भी सुरक्षित रखना चाहें, तो Google से जुड़ सकते हैं।"
              : "Listen and read everything freely without signing in. Connect Google only if you want your bookmarks, completed names, notes & playlists backed up across devices."}
          </p>

          <div className="sync-trust-strip">
            <span className="sync-trust-pill">
              <Lock size={12} color="var(--gold)" />
              {lang === "hi" ? "100% निजी डेटा" : "100% Private"}
            </span>
            <span className="sync-trust-pill">
              <ShieldCheck size={12} color="var(--crimson-deep)" />
              {lang === "hi" ? "कोई स्पैम या विज्ञापन नहीं" : "Zero Ads / Spam"}
            </span>
            <span className="sync-trust-pill">
              <Smartphone size={12} color="var(--gold)" />
              {lang === "hi" ? "सभी डिवाइस पर सिंक" : "Multi-Device Sync"}
            </span>
          </div>

          {firebaseReady ? (
            <button
              type="button"
              id={compact ? "btn-home-sync-signin" : "btn-sync-signin"}
              className="btn-google-sync"
              onClick={signInForSync}
            >
              <GoogleLogo />
              {lang === "hi" ? "Google से प्रोग्रेस सेव करें" : "Continue with Google (Optional)"}
            </button>
          ) : (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "var(--mute)" }}>
              <CheckCircle2 size={14} color="var(--gold)" />
              {lang === "hi" ? "आपके फ़ोन पर अपने-आप सेव हो रहा है" : "Automatically saved privately on this device"}
            </div>
          )}
        </>
      )}
    </section>
  );
}
