"use client";

import { Heart, Moon, Sun } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import type { TabId } from "@/lib/types";

const MENU_ITEMS: { id: TabId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "names", label: "1000 Names" },
  { id: "dhyana", label: "Dhyana" },
  { id: "progress", label: "Progress" },
  { id: "about", label: "About" },
];

export function TopBar() {
  const { lang, setLang, theme, toggleTheme, activeTab, setActiveTab } = useSanctuary();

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
          {/* Authentic Borderless Ancient Sri Chakra Emblem */}
          <img
            src="/images/sri-chakra-logo.webp"
            alt="Authentic Sri Chakra"
            className="brand-logo-img"
            width={40}
            height={40}
            style={{
              width: 40,
              height: 40,
              objectFit: "contain",
              flexShrink: 0,
              filter: "drop-shadow(0 2px 6px rgba(155, 28, 36, 0.28))",
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">{lang === "hi" ? "श्रीललिता दर्शन" : "Sri Lalita Darshan"}</div>
            <div className="brand-sub">{lang === "hi" ? "निस्वार्थ भक्ति साधना" : "Devotional Sanctuary"}</div>
          </div>
          {/* Revered Traditional Maa Lalita Portrait Medallion beside Brand Title */}
          <img
            src="/images/maa-lalita-darshan.webp"
            alt="Maa Lalita Tripurasundari"
            className="brand-medallion"
            width={34}
            height={34}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              objectFit: "cover",
              objectPosition: "center 18%",
              border: "1.5px solid var(--gold)",
              boxShadow: "0 3px 10px -3px rgba(155, 28, 36, 0.35)",
              flexShrink: 0,
            }}
          />
        </button>

        {/* Clear Desktop Menu Pill Bar */}
        <nav className="desktop-nav" aria-label="Main menu">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              id={`desktop-nav-${item.id}`}
              className={`desktop-nav-btn ${activeTab === item.id ? "active" : ""}`}
              onClick={() => {
                if (item.id === "dhyana" && activeTab === "dhyana") {
                  window.dispatchEvent(new CustomEvent("sld-dhyana-reset"));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                  setActiveTab(item.id);
                }
              }}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              {item.label}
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
            className={`icon-btn ${activeTab === "about" ? "is-playing-saffron" : ""}`}
            onClick={() => setActiveTab("about")}
            aria-label={lang === "hi" ? "समर्पण एवं सेवा-परिचय" : "Dedication and About"}
            title={lang === "hi" ? "समर्पण एवं सेवा-परिचय" : "Dedication & About"}
          >
            <Heart size={15} strokeWidth={1.9} />
          </button>

          <button
            type="button"
            id="btn-theme-toggle"
            className="icon-btn"
            aria-pressed={theme === "dark"}
            onClick={(e) => {
              const doc = document as Document & {
                startViewTransition?: (cb: () => void) => { ready: Promise<void> };
              };
              const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              if (reduced || !doc.startViewTransition) {
                toggleTheme();
                return;
              }
              const rect = e.currentTarget.getBoundingClientRect();
              const x = rect.left + rect.width / 2;
              const y = rect.top + rect.height / 2;
              const maxR = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
              );
              const vt = doc.startViewTransition(() => {
                toggleTheme();
              });
              vt.ready
                .then(() => {
                  document.documentElement.animate(
                    {
                      clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${Math.ceil(maxR)}px at ${x}px ${y}px)`,
                      ],
                    },
                    {
                      duration: 280,
                      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                      pseudoElement: "::view-transition-new(root)",
                    }
                  );
                })
                .catch(() => {});
            }}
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
