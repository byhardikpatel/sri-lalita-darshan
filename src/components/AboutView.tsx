"use client";

import { BookOpen, Flame, Heart, ShieldCheck, Sparkles } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";

export function AboutView() {
  const { lang } = useSanctuary();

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

        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.94rem", lineHeight: 1.82, color: "var(--ink-2)", margin: "0 0 12px" }}>
          {lang === "hi"
            ? "परम पूज्य गुरुदेव ओम स्वामी जी के अमूल्य मार्गदर्शन, करुणा और श्रीविद्या-साधना की प्रेरणा के बिना इस शांत भक्ति-स्थल की कल्पना भी संभव नहीं थी। यह छोटा-सा प्रयास केवल एक शिष्य की ओर से गुरुदेव के श्रीचरणों में कृतज्ञता और प्रेम की विनम्र भेंट है।"
            : "Without the boundless compassion, wisdom, and Sri Vidya inspiration of Revered Guru Om Swami Ji, this quiet sanctuary could never have taken shape. This humble offering is simply a disciple’s token of gratitude placed at his lotus feet."}
        </p>

        <div
          className={lang === "hi" ? "font-dev" : ""}
          style={{
            fontSize: "0.78rem",
            color: "var(--mute)",
            padding: "10px 12px",
            borderRadius: 12,
            background: "var(--surface-solid)",
            border: "1px solid var(--hair)",
            lineHeight: 1.55,
          }}
        >
          {lang === "hi"
            ? "स्पष्ट निवेदन: यह ओम स्वामी जी की आधिकारिक वेबसाइट नहीं है, बल्कि एक शिष्य द्वारा निस्वार्थ सेवा-भाव से तैयार किया गया स्वतंत्र भक्ति-उपहार है।"
            : "Clear Note: This is not an official website of Om Swami Ji, but an independent devotional gift lovingly prepared in selfless seva."}
        </div>
      </section>

      {/* SECTION 2: SCRIPTURAL LINEAGE & WHY SIMPLE HINDI WAS CHOSEN */}
      <section className="card reveal-on-scroll" aria-label={lang === "hi" ? "शास्त्र-प्रेरणा एवं सरल भाषा का उद्देश्य" : "Scriptural Lineage and Purpose"}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "var(--crimson-deep)" }}>
          <BookOpen size={17} />
          <h2 className="font-sacred" style={{ fontSize: "1.24rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
            {lang === "hi" ? "अर्थ, स्तोत्र एवं भाव-लेखन का स्रोत" : "Scriptural Inspiration & Purpose"}
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="meaning-panel" style={{ padding: "14px 16px" }}>
            <div className="label-pill-meaning" style={{ marginBottom: 6 }}>
              {lang === "hi" ? "1. श्रीललिता सहस्रनाम (1,000 नाम) — सौभाग्यभास्कर से प्रेरित" : "1. SRI LALITA SAHASRANAMA — INSPIRED BY SAUBHAGYA BHASKARA"}
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.9rem", lineHeight: 1.78, color: "var(--ink-2)", margin: 0 }}>
              {lang === "hi"
                ? "सभी 1,000 पावन नामों के अर्थ परम विद्वान आचार्य भास्करराय मखी (1728 ई.) के प्रामाणिक भाष्य ‘सौभाग्यभास्कर’ से प्रेरित हैं। किसी भी नाम के मूल शास्त्रीय अर्थ को बदला नहीं गया है—बस कठिन संस्कृतनिष्ठ शब्दों की जगह सरल, रोज़मर्रा की बोलचाल की हिंदी में लिखा गया है, ताकि हर साधक बिना किसी उलझन के माँ के नाम का सच्चा भाव हृदय में उतार सके।"
                : "The meanings of all 1,000 sacred names are respectfully inspired by Acharya Bhaskararaya Makhin’s authoritative commentary ‘Saubhagya Bhaskara’ (1728 CE). The authentic scriptural meaning is preserved faithfully, expressed in gentle, everyday Hindi so every devotee can connect directly with the heart of each name."}
            </p>
          </div>

          <div className="meaning-panel" style={{ padding: "14px 16px" }}>
            <div className="label-pill-meaning" style={{ marginBottom: 6 }}>
              {lang === "hi" ? "2. श्रीललितानन्दलहरी (24 संवाद) — शिवानन्दलहरी से प्रेरित मौलिक भाव" : "2. SRI LALITANANDA LAHARI — ORIGINAL DEVOTIONAL DIALOGUES"}
            </div>
            <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.9rem", lineHeight: 1.78, color: "var(--ink-2)", margin: 0 }}>
              {lang === "hi"
                ? "‘श्रीललितानन्दलहरी’ किसी प्राचीन ग्रन्थ का श्लोक-अनुवाद नहीं है, बल्कि जगद्गुरु आदि शंकराचार्य विरचित पावन ‘शिवानन्दलहरी’ की अनन्य भक्ति-भावना से प्रेरणा लेकर, माँ ललिता महात्रिपुरसुन्दरी के प्रति सरल हिंदी में लिखा गया एक मौलिक हृदय-संवाद है—जिसका पूरा ऑडियो भी यहाँ उपलब्ध है।"
                : "‘Sri Lalitananda Lahari’ is not a traditional scripture, but an original 24-part heart-to-heart devotional offering to Maa Lalita written in simple Hindi, lovingly inspired by the bhakti spirit of Adi Shankaracharya’s ‘Shivananda Lahari’—complete with full audio."}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: ABOUT THE SEVAK / WRITER — BY HARDIK PATEL (SEPARATE HUMBLE SECTION) */}
      <section className="card reveal-on-scroll" aria-label={lang === "hi" ? "सेवक एवं लेखक परिचय" : "About the Sevak"}>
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
            marginBottom: 14,
          }}
        >
          <Heart size={13} />
          {lang === "hi" ? "विनम्र सेवा एवं भाव-लेखन · SEVAK & WRITER" : "HUMBLE SEVA & DEVOTIONAL WRITING"}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", marginBottom: 16 }}>
          <img
            src="/images/hardik-patel.jpg"
            alt="Hardik Patel"
            width={88}
            height={88}
            style={{
              width: 88,
              height: 88,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2.5px solid var(--gold)",
              boxShadow: "0 10px 24px -10px rgba(0,0,0,0.35)",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 210 }}>
            <h2 className="font-sacred" style={{ fontSize: "1.34rem", fontWeight: 700, margin: "0 0 4px", color: "var(--ink)" }}>
              Hardik Patel
            </h2>
            <div style={{ fontSize: "0.82rem", color: "var(--gold)", fontWeight: 700 }}>
              {lang === "hi"
                ? "माँ ललिता का एक साधारण सेवक · सरल हिंदी भाव-लेखन एवं प्रस्तुति"
                : "A humble child of Maa Lalita · Devotional Hindi writing & creation"}
            </div>
          </div>
        </div>

        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.94rem", lineHeight: 1.84, color: "var(--ink-2)", margin: "0 0 12px" }}>
          {lang === "hi"
            ? "मैं कोई बड़ा विद्वान, शास्त्री या आचार्य नहीं हूँ—बस माँ ललिता का एक साधारण-सा बालक हूँ। जब मैं स्वयं श्रीललिता सहस्रनाम और ध्यान का अभ्यास कर रहा था, तो महसूस हुआ कि बहुत-से साधक कठिन भाषा या बिखरे हुए संसाधनों की वजह से माँ के नामों के भाव से जुड़ नहीं पाते। बस इसी एक इच्छा से कि हर कोई एकदम सरल, अपनेपन भरी हिंदी में माँ के 1,000 नाम, ऑडियो, वीडियो और ध्यान को बिना किसी भटकाव के सुन-पढ़ सके—यह ‘श्रीललिता दर्शन’ तैयार किया गया है।"
            : "I am neither a scholar nor an acharya—simply an ordinary child of Maa Lalita. While practicing Sri Lalita Sahasranama and daily meditation, I felt how often devotees struggle to connect with the living meaning behind heavy translations or distracting apps. With one simple wish—that anyone may read, listen, and meditate on Maa’s 1,000 names, Dhyana, and stotras in warm, effortless Hindi without a single distraction—‘Sri Lalita Darshan’ was lovingly created."}
        </p>

        <p className={lang === "hi" ? "font-dev" : ""} style={{ fontSize: "0.9rem", lineHeight: 1.78, color: "var(--ink-2)", margin: "0 0 16px" }}>
          {lang === "hi"
            ? "यदि इसमें कहीं भी कोई भाव अच्छा लगे तो वह केवल माँ ललिता और गुरुदेव की कृपा है; और यदि कहीं कोई त्रुटि रह गई हो तो वह मेरी ही अल्पबुद्धि है—कृपया एक बालक की भूल मानकर क्षमा कीजिएगा।"
            : "Whatever warmth or clarity touches your heart here belongs solely to the grace of Maa Lalita and Guru; whatever shortcomings remain are entirely mine."}
        </p>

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
    </div>
  );
}
