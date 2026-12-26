"use client";

import { Heart, Sparkles, X } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";

export function AboutSheet() {
  const { aboutOpen, setAboutOpen, lang } = useSanctuary();

  if (!aboutOpen) return null;

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="About and Dedication"
      onClick={() => setAboutOpen(false)}
    >
      <div
        className="sheet-panel"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 600 }}
      >
        <div className="sheet-handle" />

        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <div className="font-mono-label" style={{ fontSize: "0.68rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.08em" }}>
              {lang === "hi" ? "समर्पण एवं परिचय" : "DEDICATION & ABOUT"}
            </div>
            <h2 className="font-sacred" style={{ fontSize: "1.45rem", fontWeight: 700, margin: "2px 0 0", color: "var(--ink)" }}>
              {lang === "hi" ? "गुरु-वन्दना एवं सेवा-निवेदन" : "Guru Gratitude & About the Maker"}
            </h2>
          </div>

          <button
            type="button"
            id="btn-about-close"
            className="icon-btn"
            onClick={() => setAboutOpen(false)}
            aria-label="Close About"
          >
            <X size={18} />
          </button>
        </div>

        {/* SECTION 1: GURU GRATITUDE — OM SWAMI JI (SEPARATE, REVERENT SECTION) */}
        <section
          className="card-flat"
          style={{
            padding: 18,
            marginBottom: 16,
            borderColor: "var(--gold)",
            background: "var(--surface-tint)",
          }}
          aria-label="Guru Dedication"
        >
          <div className="font-mono-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.68rem", color: "var(--crimson-deep)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 12 }}>
            <Sparkles size={13} />
            {lang === "hi" ? "परम पूज्य गुरुदेव के श्रीचरणों में समर्पित" : "HUMBLY DEDICATED AT THE LOTUS FEET OF GURU"}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <div
              style={{
                borderRadius: 14,
                overflow: "hidden",
                border: "1.5px solid var(--gold)",
                background: "#120F0E",
                aspectRatio: "3 / 4",
              }}
            >
              <img
                src="/images/om-swami-darshan-3.jpg"
                alt="Om Swami Ji in saffron robes"
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block" }}
              />
            </div>

            <div
              style={{
                borderRadius: 14,
                overflow: "hidden",
                border: "1.5px solid var(--gold)",
                background: "#120F0E",
                aspectRatio: "3 / 4",
              }}
            >
              <img
                src="/images/om-swami.jpg"
                alt="Om Swami Ji Darshan"
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block" }}
              />
            </div>

            <div
              style={{
                borderRadius: 14,
                overflow: "hidden",
                border: "1.5px solid var(--gold)",
                background: "#120F0E",
                aspectRatio: "3 / 4",
                position: "relative",
              }}
            >
              <img
                src="/images/om-swami-charan.jpg"
                alt="Sri Guru Charan Paduka"
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center bottom", display: "block" }}
              />
              <span
                className="font-dev"
                style={{
                  position: "absolute",
                  left: 6,
                  right: 6,
                  bottom: 6,
                  textAlign: "center",
                  fontSize: "0.64rem",
                  fontWeight: 700,
                  color: "#F7DF9C",
                  background: "rgba(18, 13, 10, 0.76)",
                  padding: "3px 5px",
                  borderRadius: 999,
                }}
              >
                {lang === "hi" ? "श्री गुरु चरण" : "Guru Charan"}
              </span>
            </div>
          </div>

          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.9rem", lineHeight: 1.72, color: "var(--ink)", margin: "0 0 8px" }}>
            {lang === "hi"
              ? "परम पूज्य गुरुदेव ओम स्वामी जी के श्रीचरणों में कोटि-कोटि प्रणाम। उनकी करुणामयी प्रेरणा, श्रीविद्या भक्ति और सरल साधना-मार्ग के प्रकाश से ही यह निःस्वार्थ डिजिटल सैंक्चुअरी बनाने का संकल्प जागृत हुआ।"
              : "With deepest reverence and gratitude at the lotus feet of my Guru, Om Swami Ji. His boundless compassion and luminous guidance in devotion to Maa Lalita inspired this humble digital sanctuary."}
          </p>
          <p style={{ fontSize: "0.74rem", color: "var(--mute)", margin: 0 }}>
            {lang === "hi"
              ? "नोट: यह एक शिष्य की विनम्र सेवा-भेंट है, न कि कोई आधिकारिक संस्थागत वेबसाइट।"
              : "Note: This is an independent seeker’s humble seva offering, not an official institutional website."}
          </p>
        </section>

        {/* SECTION 2: SCRIPTURAL LINEAGE — ACHARYA BHASKARARAYA MAKHIN */}
        <section
          style={{
            borderLeft: "3px solid var(--gold)",
            background: "var(--surface-soft)",
            borderRadius: "0 16px 16px 0",
            padding: "13px 16px",
            marginBottom: 16,
          }}
          aria-label="Scriptural Lineage"
        >
          <div className="font-mono-label" style={{ fontSize: "0.66rem", color: "var(--gold)", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>
            {lang === "hi" ? "अर्थ-स्रोत · आचार्य भास्करराय मखिन् (सौभाग्यभास्कर)" : "SCRIPTURAL SOURCE · SAUBHAGYA BHASKARA"}
          </div>
          <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", lineHeight: 1.66, color: "var(--ink-2)", margin: 0 }}>
            {lang === "hi"
              ? "इन 1,000 पावन नामों का अर्थ महान श्रीविद्या आचार्य भास्करराय के प्रसिद्ध भाष्य ‘सौभाग्यभास्कर’ (1728 ई.) से प्रेरित है। मूल अर्थ को बिना बदले, इन्हें सरल और रोज़मर्रा की बोलचाल की हिंदी में भावपूर्वक लिखा गया है — ताकि हर साधक बिना किसी कठिन शब्दावली के सीधे हृदय से जुड़ सके।"
              : "The meanings of all 1,000 sacred names are respectfully inspired by Acharya Bhaskararaya Makhin’s commentary, Saubhagya Bhaskara (1728 CE)—preserving the true meaning while expressing it in simple, everyday devotional Hindi."}
          </p>
        </section>

        {/* SECTION 3: ABOUT THE MAKER — BY HARDIK PATEL (SEPARATE CARD) */}
        <section
          className="card-flat"
          style={{
            padding: 16,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
          aria-label="About the Maker"
        >
          <img
            src="/images/hardik-patel.jpg"
            alt="Hardik Patel"
            width={64}
            height={64}
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid var(--gold)",
              flexShrink: 0,
              boxShadow: "0 6px 16px rgba(0,0,0,0.20)",
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: "0.68rem", color: "var(--crimson-deep)", fontWeight: 700, marginBottom: 3 }} className="font-mono-label">
              <Heart size={12} />
              ABOUT THE MAKER · OPEN SEVA
            </div>
            <div style={{ fontSize: "0.98rem", fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
              By Hardik Patel
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.82rem", lineHeight: 1.58, color: "var(--ink-2)", margin: 0 }}>
              {lang === "hi"
                ? "माँ श्रीललिता त्रिपुरसुन्दरी के साधकों के लिए 100% फ्री, ज़ीरो विज्ञापन, ज़ीरो पेवॉल और ज़ीरो अनिवार्य लॉगिन के साथ प्रेमपूर्वक निर्मित।"
                : "Lovingly crafted for seekers of Maa Lalita Tripurasundari — 100% free, zero ads, zero paywalls, zero mandatory login."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
