"use client";

import { FormEvent, useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Flame, Heart, Mail, MessageSquareHeart, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import { type FeedbackCategory, submitSevaFeedback } from "@/lib/firebase";

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  "Correction / Mistake",
  "Suggestion",
  "Note",
];

export function AboutView() {
  const { lang } = useSanctuary();
  const [fbName, setFbName] = useState("");
  const [fbCategory, setFbCategory] = useState<FeedbackCategory>("Correction / Mistake");
  const [fbMessage, setFbMessage] = useState("");
  const [fbState, setFbState] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [creatorSpotlight, setCreatorSpotlight] = useState(false);

  useEffect(() => {
    const triggerSpotlight = () => {
      try {
        window.sessionStorage.removeItem("sld_scroll_creator");
      } catch {
        // ignore
      }
      const el = document.getElementById("about-creator-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setCreatorSpotlight(true);
      window.setTimeout(() => setCreatorSpotlight(false), 1250);
    };

    try {
      if (window.sessionStorage.getItem("sld_scroll_creator") === "1") {
        window.setTimeout(triggerSpotlight, 120);
      }
    } catch {
      // ignore
    }

    window.addEventListener("sld-spotlight-creator", triggerSpotlight);
    return () => window.removeEventListener("sld-spotlight-creator", triggerSpotlight);
  }, []);

  const mailtoHref = `mailto:healthbyhardik@gmail.com?subject=${encodeURIComponent(
    `[Sri Lalita Darshan] ${fbCategory}`
  )}&body=${encodeURIComponent(
    `${fbMessage.trim() || "(Write your message here)"}\n\n— ${fbName.trim() || "A Seeker"}`
  )}`;

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = fbMessage.trim();
    if (trimmed.length < 3 || fbState === "sending") return;
    setFbState("sending");
    const ok = await submitSevaFeedback({
      name: fbName,
      category: fbCategory,
      message: trimmed,
    });
    if (ok) {
      setFbState("sent");
      setFbMessage("");
      setFbName("");
    } else {
      setFbState("fallback");
    }
  };

  return (
    <div className="view-enter" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Page Header */}
      <div>
        <div className="label-pill-shloka" style={{ marginBottom: 8 }}>
          {lang === "hi" ? "गुरु-वन्दना · समर्पण · निस्वार्थ सेवा" : "GURU GRATITUDE · DEDICATION · OPEN SEVA"}
        </div>
        <h1
          className="font-sacred"
          style={{ fontSize: "1.95rem", fontWeight: 700, margin: "0 0 6px", color: "var(--ink)", lineHeight: 1.25 }}
        >
          {lang === "hi" ? "समर्पण एवं सेवा-परिचय" : "Dedication & About the Sevak"}
        </h1>
        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.88rem", color: "var(--mute)", margin: 0, lineHeight: 1.6 }}>
          {lang === "hi"
            ? "माँ श्रीललिता महात्रिपुरसुन्दरी के श्रीचरणों और परम पूज्य गुरुदेव की करुणा को समर्पित एक शांत, निस्वार्थ प्रयास।"
            : "A quiet, selfless devotional offering dedicated to Maa Sri Lalita Mahatripurasundari and the boundless grace of Guru."}
        </p>
      </div>

      {/* SECTION 1: GURU GRATITUDE — OM SWAMI JI (SEPARATE, REVERENT SECTION) */}
      <section
        className="card reveal-on-scroll"
        style={{
          borderColor: "var(--gold)",
          background: "var(--surface-tint)",
        }}
        aria-label={lang === "hi" ? "परम पूज्य गुरुदेव को समर्पण" : "Guru Dedication"}
      >
        <div
          className="font-mono-label"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.68rem",
            color: "var(--crimson-deep)",
            fontWeight: 700,
            letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          <Sparkles size={13} />
          {lang === "hi"
            ? "परम पूज्य गुरुदेव ओम स्वामी जी के श्रीचरणों में समर्पित"
            : "HUMBLY DEDICATED AT THE LOTUS FEET OF GURU OM SWAMI JI"}
        </div>

        {/* 3 Revered Photos of Om Swami Ji */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              borderRadius: 16,
              overflow: "hidden",
              border: "2px solid var(--gold)",
              background: "#120F0E",
              aspectRatio: "3 / 4",
              boxShadow: "0 10px 24px -12px rgba(0,0,0,0.35)",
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
              borderRadius: 16,
              overflow: "hidden",
              border: "2px solid var(--gold)",
              background: "#120F0E",
              aspectRatio: "3 / 4",
              boxShadow: "0 10px 24px -12px rgba(0,0,0,0.35)",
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
              borderRadius: 16,
              overflow: "hidden",
              border: "2px solid var(--gold)",
              background: "#120F0E",
              aspectRatio: "3 / 4",
              boxShadow: "0 10px 24px -12px rgba(0,0,0,0.35)",
            }}
          >
            <img
              src="/images/om-swami-charan.jpg"
              alt="Sacred Lotus Feet of Om Swami Ji"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center", display: "block" }}
            />
          </div>
        </div>

        <h2 className="font-sacred" style={{ fontSize: "1.28rem", fontWeight: 700, margin: "0 0 8px", color: "var(--ink)" }}>
          {lang === "hi" ? "गुरु-कृपा ही इस सेवा का आधार है" : "Guru’s Grace Is the Seed of This Offering"}
        </h2>

        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.94rem", lineHeight: 1.84, color: "var(--ink-2)", margin: "0 0 12px" }}>
          {lang === "hi"
            ? "परम पूज्य गुरुदेव ओम स्वामी जी के मार्गदर्शन, करुणा और श्रीविद्या-साधना की प्रेरणा के बिना इस शांत भक्ति-स्थल की कल्पना भी संभव नहीं थी। यह छोटा-सा प्रयास केवल एक शिष्य की ओर से गुरुदेव के श्रीचरणों में कृतज्ञता और प्रेम की विनम्र भेंट है।"
            : "Without the boundless compassion, wisdom, and Sri Vidya inspiration of Revered Guru Om Swami Ji, this quiet sanctuary could never have taken shape. This humble offering is simply a disciple’s token of gratitude placed at his lotus feet."}
        </p>

        <div
          className={lang === "hi" ? "font-dev" : ""}
          style={{
            fontSize: "0.8rem",
            color: "var(--mute)",
            padding: "10px 12px",
            borderRadius: 12,
            background: "var(--surface-solid)",
            border: "1px solid var(--hair)",
            lineHeight: 1.58,
          }}
        >
          {lang === "hi"
            ? "स्पष्ट निवेदन: यह ओम स्वामी जी की आधिकारिक वेबसाइट नहीं है, बल्कि एक शिष्य द्वारा निस्वार्थ सेवा-भाव से तैयार किया गया स्वतंत्र भक्ति-उपहार है।"
            : "Clear Note: This is not an official website of Om Swami Ji, but an independent devotional gift lovingly prepared in selfless seva."}
        </div>
      </section>

      {/* SECTION 2: SCRIPTURAL LINEAGE & SIMPLE HINDI AUTHORSHIP (BOTH CLEARLY EXPLAINED) */}
      <section className="card reveal-on-scroll" aria-label={lang === "hi" ? "अर्थ, स्तोत्र एवं भाव-लेखन का स्रोत" : "Scriptural Lineage and Purpose"}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "var(--crimson-deep)" }}>
          <BookOpen size={17} />
          <h2 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
            {lang === "hi" ? "अर्थ, स्तोत्र एवं भाव-लेखन का स्रोत" : "Scriptural Source & Devotional Writing"}
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Box 1: Sri Lalita Sahasranama (1,000 Names) */}
          <div className="meaning-panel" style={{ padding: "16px 16px" }}>
            <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
              {lang === "hi" ? "1. श्रीललिता सहस्रनाम (1,000 नाम) — सौभाग्यभास्कर से प्रेरित" : "1. SRI LALITA SAHASRANAMA — BASED ON SAUBHAGYA BHASKARA"}
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.92rem", lineHeight: 1.82, color: "var(--ink-2)", margin: "0 0 12px" }}>
              {lang === "hi"
                ? "सभी 1,000 पावन नामों का प्रामाणिक अर्थ परम विद्वान आचार्य भास्करराय मखी (1728 ई.) के प्रसिद्ध भाष्य ‘सौभाग्यभास्कर’ से लिया गया है। किसी भी नाम का मूल और सही अर्थ बिल्कुल नहीं बदला गया है—बस कठिन संस्कृतनिष्ठ शब्दों की जगह मैंने इसे सरल, रोज़मर्रा की बोलचाल की हिंदी में लिखा है, ताकि हर साधक बिना किसी उलझन के हर नाम का सही भाव आसानी से समझ सके।"
                : "The authentic meaning of all 1,000 sacred names is drawn from Acharya Bhaskararaya Makhin’s renowned commentary ‘Saubhagya Bhaskara’ (1728 CE). The true scriptural meaning has not been altered—it has simply been written in gentle, everyday Hindi so anyone can absorb the meaning effortlessly."}
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ink)" }}>
                {lang === "hi" ? "सरल हिंदी भाव-लेखन — By Hardik Patel" : "Simple Hindi Writing — By Hardik Patel"}
              </span>
              <img
                src="/images/hardik-patel.jpg"
                alt="Hardik Patel"
                width={52}
                height={52}
                loading="lazy"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  objectFit: "cover",
                  objectPosition: "center top",
                  border: "1.5px solid var(--gold)",
                  flexShrink: 0,
                }}
              />
            </div>
          </div>

          {/* Box 2: Sri Lalitananda Lahari (24 Dialogues) */}
          <div className="meaning-panel" style={{ padding: "16px 16px" }}>
            <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
              {lang === "hi" ? "2. श्रीललितानन्दलहरी (24 संवाद) — शिवानन्दलहरी से प्रेरित" : "2. SRI LALITANANDA LAHARI — INSPIRED BY SHIVANANDA LAHARI"}
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.92rem", lineHeight: 1.82, color: "var(--ink-2)", margin: "0 0 12px" }}>
              {lang === "hi"
                ? "जगद्गुरु आदि शंकराचार्य विरचित पावन ‘शिवानन्दलहरी’ को पढ़ने के बाद, उसी अनन्य भक्ति-भावना से प्रेरित होकर मैंने माँ ललिता महात्रिपुरसुन्दरी के लिए यह ‘श्रीललितानन्दलहरी’ (24 हृदय-संवाद) सरल, बोलचाल की हिंदी में लिखा है। इसमें संस्कृत श्लोक नहीं हैं—यह केवल सरल हिंदी का भावपूर्ण संवाद है, जिसे आप रोज़ सुबह शांति और प्रेम के साथ पढ़ और सुन सकते हैं।"
                : "After reading Adi Shankaracharya’s sacred ‘Shivananda Lahari’ and feeling deeply moved by its devotion, I wrote these 24 heart-to-heart dialogues (‘Sri Lalitananda Lahari’) for Maa Lalita Mahatripurasundari in simple, everyday Hindi—with no Sanskrit verses—so you can peacefully read and listen every morning."}
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ink)" }}>
                {lang === "hi" ? "रचना एवं भाव-लेखन — By Hardik Patel" : "Written in Simple Hindi — By Hardik Patel"}
              </span>
              <img
                src="/images/hardik-patel.jpg"
                alt="Hardik Patel"
                width={52}
                height={52}
                loading="lazy"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  objectFit: "cover",
                  objectPosition: "center top",
                  border: "1.5px solid var(--gold)",
                  flexShrink: 0,
                }}
              />
            </div>
          </div>

          {/* Box 3: Keshadi-Pada Dhyana (7 Steps) */}
          <div className="meaning-panel" style={{ padding: "16px 16px" }}>
            <div className="label-pill-meaning" style={{ marginBottom: 8 }}>
              {lang === "hi"
                ? "3. केशादि-पाद ध्यान (7 चरण) — श्रीललिता सहस्रनाम से प्रेरित"
                : "3. KESHADI-PADA DHYANA (7 STEPS) — DRAWN FROM SRI LALITA SAHASRANAMA"}
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.92rem", lineHeight: 1.82, color: "var(--ink-2)", margin: "0 0 12px" }}>
              {lang === "hi"
                ? "यह कोई अलग प्राचीन शास्त्र नहीं है—बल्कि श्रीललिता सहस्रनाम के केशादि-पाद वर्णन (माँ के सिर से चरणों तक का दिव्य रूप), आचार्य भास्करराय के ‘सौभाग्यभास्कर’ और सौन्दर्यलहरी के भावों को लेकर मैंने इसे सरल, बोलचाल की हिंदी में लिखा है, ताकि आप हर दिन सहस्रनाम पाठ शुरू करने से पहले शांत मन से माँ के जीवंत रूप का ध्यान कर सकें।"
                : "This is not a separate ancient scripture—rather, drawing directly from the head-to-foot (Keshadi-Pada) description of Maa Lalita in the Sri Lalita Sahasranama, Acharya Bhaskararaya’s Saubhagya Bhaskara, and Saundarya Lahari, I wrote this guided meditation in simple, everyday Hindi so you can gently rest in Mother’s living presence before beginning your daily recitation."}
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ink)" }}>
                {lang === "hi" ? "सरल हिंदी भाव-लेखन — By Hardik Patel" : "Simple Hindi Writing — By Hardik Patel"}
              </span>
              <img
                src="/images/hardik-patel.jpg"
                alt="Hardik Patel"
                width={52}
                height={52}
                loading="lazy"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  objectFit: "cover",
                  objectPosition: "center top",
                  border: "1.5px solid var(--gold)",
                  flexShrink: 0,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ABOUT THE SEVAK / WRITER — FULL UNCROPPED PHOTO + HEARTFELT NOTE */}
      <section
        id="about-creator-section"
        className="card"
        style={{ scrollMarginTop: 90 }}
        aria-label={lang === "hi" ? "सेवक एवं लेखक परिचय" : "About the Sevak"}
      >
        <div
          className="font-mono-label"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.68rem",
            color: "var(--gold)",
            fontWeight: 700,
            letterSpacing: "0.06em",
            marginBottom: 16,
          }}
        >
          <Heart size={13} />
          {lang === "hi" ? "विनम्र सेवा एवं परिचय · SEVAK & WRITER" : "HUMBLE SEVA & INTRODUCTION"}
        </div>

        {/* Full Uncropped High-Res Portrait so Face & Presence Are Crystal Clear */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 22,
            flexWrap: "wrap",
            marginBottom: 18,
          }}
        >
          <div
            className={creatorSpotlight ? "creator-portrait-spotlight" : ""}
            style={{
              width: "100%",
              maxWidth: 230,
              borderRadius: 20,
              overflow: "hidden",
              border: "2.5px solid var(--gold)",
              background: "#161210",
              boxShadow: "0 14px 32px -14px rgba(0, 0, 0, 0.40)",
              flexShrink: 0,
              margin: "0 auto",
            }}
          >
            <img
              src="/images/hardik-patel-full.jpg"
              alt="Hardik Patel"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
              }}
            />
          </div>

          <div style={{ flex: 1, minWidth: 240 }}>
            <h2 className="font-sacred" style={{ fontSize: "1.42rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}>
              Hardik Patel
            </h2>
            <div style={{ fontSize: "0.84rem", color: "var(--gold)", fontWeight: 700, marginBottom: 14 }}>
              {lang === "hi"
                ? "माँ ललिता का एक साधारण सेवक · सरल हिंदी भाव-लेखन एवं प्रस्तुति"
                : "A humble child of Maa Lalita · Devotional Hindi writing & creation"}
            </div>

            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.94rem", lineHeight: 1.84, color: "var(--ink-2)", margin: "0 0 12px" }}>
              {lang === "hi"
                ? "मैं कोई विद्वान, शास्त्री या आचार्य नहीं हूँ—केवल माँ ललिता का एक साधारण-सा बालक हूँ। जब मैं स्वयं श्रीललिता सहस्रनाम और ध्यान का अभ्यास कर रहा था, तो मैंने महसूस किया कि कठिन भाषा और बिखरी हुई जानकारी की वजह से बहुत-से लोग माँ के नामों के असली भाव से जुड़ नहीं पाते। बस इसी एक इच्छा से कि हर कोई एकदम सरल और अपनेपन भरी हिंदी में माँ के 1,000 नाम, ऑडियो, वीडियो और ध्यान बिना किसी भटकाव के सुन और पढ़ सके—यह ‘श्रीललिता दर्शन’ तैयार किया गया है।"
                : "I am neither a scholar nor an acharya—simply an ordinary child of Maa Lalita. While practicing Sri Lalita Sahasranama and daily meditation, I noticed how often people struggle to connect with the living essence behind heavy translations or scattered resources. With one simple wish—that anyone may read, listen, and meditate on Maa’s 1,000 names, Dhyana, and stotras in warm, everyday Hindi without a single distraction—‘Sri Lalita Darshan’ was lovingly created."}
            </p>

            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.91rem", lineHeight: 1.8, color: "var(--ink-2)", margin: 0 }}>
              {lang === "hi"
                ? "यदि इसमें कहीं भी कोई भाव आपके हृदय को छू जाए, तो वह केवल माँ ललिता और गुरुदेव की कृपा है; और यदि कहीं कोई कमी रह गई हो, तो कृपया उसे एक बालक की भूल मानकर क्षमा कीजिएगा।"
                : "Whatever warmth or clarity touches your heart here belongs solely to the grace of Maa Lalita and Guru; whatever shortcomings remain are entirely mine—please forgive them as a child’s humble attempt."}
            </p>
          </div>
        </div>

        {/* Open Seva Vow Pills */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 8,
            paddingTop: 14,
            borderTop: "1px solid var(--hair)",
          }}
        >
          <div className="sync-trust-pill" style={{ padding: "8px 12px", borderRadius: 12 }}>
            <ShieldCheck size={14} color="var(--gold)" />
            {lang === "hi" ? "100% निःशुल्क (₹0)" : "100% Free Forever"}
          </div>
          <div className="sync-trust-pill" style={{ padding: "8px 12px", borderRadius: 12 }}>
            <Heart size={14} color="var(--crimson-deep)" />
            {lang === "hi" ? "शून्य विज्ञापन / पॉपअप" : "Zero Ads or Popups"}
          </div>
          <div className="sync-trust-pill" style={{ padding: "8px 12px", borderRadius: 12 }}>
            <Flame size={14} color="var(--gold)" />
            {lang === "hi" ? "निस्वार्थ सेवा संकल्प" : "Open Seva Offering"}
          </div>
        </div>

        <div className="font-sacred" style={{ textAlign: "center", color: "var(--crimson-deep)", fontSize: "1rem", fontWeight: 700, marginTop: 18 }}>
          ॥ ॐ श्रीमात्रे नमः • श्रीललिता महात्रिपुरसुन्दर्यै नमः ॥
        </div>
      </section>

      {/* SECTION 4: QUIET FEEDBACK / CORRECTION CARD (ABOUT PAGE ONLY) */}
      <section className="card-flat reveal-on-scroll" aria-label="Share Feedback or Spot a Mistake">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, color: "var(--crimson-deep)" }}>
          <MessageSquareHeart size={17} />
          <h2 className="font-sacred" style={{ fontSize: "1.16rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
            Share Feedback or Spot a Mistake?
          </h2>
        </div>
        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.84rem", color: "var(--mute)", margin: "0 0 14px", lineHeight: 1.6 }}>
          {lang === "hi"
            ? "यदि कहीं किसी नाम के उच्चारण, अर्थ या ऑडियो में कोई त्रुटि दिखे, या आपका कोई विनम्र सुझाव हो, तो कृपया नीचे साझा करें।"
            : "If you notice a pronunciation, spelling, or meaning correction—or have a gentle suggestion—please share it below."}
        </p>

        {fbState === "sent" ? (
          <div
            className="fade-swap-200"
            style={{
              padding: "14px 16px",
              borderRadius: 14,
              background: "var(--gold-soft)",
              border: "1px solid var(--gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 9, color: "var(--ink)" }}>
              <CheckCircle2 size={18} color="var(--gold)" />
              <span className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.86rem", fontWeight: 600 }}>
                {lang === "hi"
                  ? "हृदय से धन्यवाद! आपका संदेश सुरक्षित प्राप्त हो गया है।"
                  : "Thank you warmly! Your message has been received."}
              </span>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: "6px 12px", fontSize: "0.76rem" }}
              onClick={() => setFbState("idle")}
            >
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
              <input
                id="input-feedback-name"
                type="text"
                maxLength={80}
                value={fbName}
                onChange={(e) => setFbName(e.target.value)}
                placeholder={lang === "hi" ? "आपका नाम (वैकल्पिक)" : "Your name (optional)"}
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid var(--hair-strong)",
                  background: "var(--surface-solid)",
                  color: "var(--ink)",
                  fontSize: "0.86rem",
                  outline: "none",
                }}
              />

              <select
                id="select-feedback-category"
                value={fbCategory}
                onChange={(e) => setFbCategory(e.target.value as FeedbackCategory)}
                aria-label="Feedback category"
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid var(--hair-strong)",
                  background: "var(--surface-solid)",
                  color: "var(--ink)",
                  fontSize: "0.86rem",
                  outline: "none",
                }}
              >
                {FEEDBACK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <textarea
                id="textarea-feedback-message"
                rows={3}
                required
                minLength={3}
                maxLength={1000}
                value={fbMessage}
                onChange={(e) => {
                  setFbMessage(e.target.value);
                  if (fbState === "fallback") setFbState("idle");
                }}
                placeholder={
                  lang === "hi"
                    ? "अपना संदेश या सुधार लिखें (जैसे: नाम #42 के अर्थ में...)"
                    : "Write your correction, suggestion, or note (max 1,000 characters)..."
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid var(--hair-strong)",
                  background: "var(--surface-solid)",
                  color: "var(--ink)",
                  fontSize: "0.88rem",
                  lineHeight: 1.58,
                  resize: "vertical",
                  outline: "none",
                }}
              />
              <div className="font-mono-label" style={{ textAlign: "right", fontSize: "0.68rem", color: "var(--mute)", marginTop: 3 }}>
                {fbMessage.length}/1000
              </div>
            </div>

            {fbState === "fallback" && (
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "var(--crimson-deep)",
                  background: "var(--crimson-soft)",
                  padding: "8px 12px",
                  borderRadius: 10,
                }}
              >
                {lang === "hi"
                  ? "अभी ऑनलाइन सेव नहीं हो पाया—आप नीचे 'Or email directly' पर क्लिक करके सीधे ईमेल भेज सकते हैं।"
                  : "Could not save right now (offline or unavailable)—please use 'Or email directly' below."}
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginTop: 2 }}>
              <button
                type="submit"
                id="btn-send-feedback"
                className="btn-primary"
                disabled={fbState === "sending" || fbMessage.trim().length < 3}
                style={{ padding: "10px 18px", fontSize: "0.84rem", opacity: fbState === "sending" ? 0.7 : 1 }}
              >
                <Send size={14} />
                {fbState === "sending" ? "Sending..." : "Send Feedback"}
              </button>

              <a
                href={mailtoHref}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "var(--mute)",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                <Mail size={13} />
                Or email directly
              </a>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
