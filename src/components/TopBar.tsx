"use client";

import { Heart, Moon, Sun } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import type { TabId } from "@/lib/types";

const MENU_ITEMS: { id: TabId; labelHi: string; labelEn: string }[] = [
  { id: "home", labelHi: "होम", labelEn: "Home" },
  { id: "names", labelHi: "1000 नाम", labelEn: "1000 Names" },
  { id: "dhyana", labelHi: "ध्यान", labelEn: "Dhyana" },
  { id: "progress", labelHi: "प्रोग्रेस", labelEn: "Progress" },
];

export function TopBar() {
  const { lang, setLang, theme, toggleTheme, activeTab, setActiveTab, setAboutOpen } = useSanctuary();

  return (
    <header className="top-bar">
      <div className="top-bar-inner">
        <button
          type="button"
          className="brand-mark"
          onClick={() => setActiveTab("home")}
          aria-label={lang === "hi" ? "होम पर जाएँ" : "Go to Home"}
          id="btn-brand-home"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <circle cx="18" cy="18" r="15.5" stroke="var(--gold)" strokeWidth="1.4" />
            <circle cx="18" cy="18" r="11.5" stroke="var(--crimson)" strokeWidth="1" opacity="0.75" />
            <polygon points="18,7 27,23 9,23" stroke="var(--gold)" strokeWidth="1.2" fill="none" />
            <polygon points="18,29 9,13 27,13" stroke="var(--crimson)" strokeWidth="1.2" fill="none" />
            <circle cx="18" cy="18" r="2.2" fill="var(--gold)" />
          </svg>
          <div>
            <div className="brand-title">{lang === "hi" ? "श्रीललिता दर्शन" : "Sri Lalita Darshan"}</div>
            <div className="brand-sub">{lang === "hi" ? "निस्वार्थ भक्ति साधना" : "Devotional Sanctuary"}</div>
          </div>
        </button>

        {/* Clear Desktop Menu Pill Bar */}
        <nav className="desktop-nav" aria-label="Main menu">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              id={`desktop-nav-${item.id}`}
              className={`desktop-nav-btn ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              {lang === "hi" ? item.labelHi : item.labelEn}
            </button>
          ))}
        </nav>

        <div className="top-controls">
          <div className="lang-toggle" role="group" aria-label="Scriptural language">
            <button
              type="button"
              id="btn-lang-hi"
              className={`lang-btn font-dev ${lang === "hi" ? "active" : ""}`}
              onClick={() => setLang("hi")}
              aria-pressed={lang === "hi"}
            >
              हिं
            </button>
            <button
              type="button"
              id="btn-lang-en"
              className={`lang-btn ${lang === "en" ? "active" : ""}`}
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            id="btn-about-open"
            className="icon-btn"
            onClick={() => setAboutOpen(true)}
            aria-label={lang === "hi" ? "गुरु-वन्दना एवं परिचय" : "About and Dedication"}
            title={lang === "hi" ? "गुरु-वन्दना एवं परिचय" : "Dedication & About"}
          >
            <Heart size={15} strokeWidth={1.9} />
          </button>

          <button
            type="button"
            id="btn-theme-toggle"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to Dark Sanctuary mode" : "Switch to Morning Light mode"}
            title={theme === "light" ? (lang === "hi" ? "डार्क मोड" : "Dark Sanctuary") : lang === "hi" ? "लाइट मोड" : "Morning Ivory"}
          >
            {theme === "light" ? <Moon size={16} strokeWidth={1.85} /> : <Sun size={16} strokeWidth={1.85} />}
          </button>
        </div>
      </div>
    </header>
  );
}
