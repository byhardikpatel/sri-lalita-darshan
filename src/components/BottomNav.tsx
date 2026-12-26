"use client";

import { BookOpen, Compass, Heart, Home, Sparkles } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import type { TabId } from "@/lib/types";

const NAV_ITEMS: { id: TabId; labelHi: string; labelEn: string; icon: typeof Home }[] = [
  { id: "home", labelHi: "होम", labelEn: "Home", icon: Home },
  { id: "names", labelHi: "1000 नाम", labelEn: "1000 Names", icon: BookOpen },
  { id: "dhyana", labelHi: "ध्यान", labelEn: "Dhyana", icon: Sparkles },
  { id: "progress", labelHi: "प्रोग्रेस", labelEn: "Progress", icon: Compass },
  { id: "about", labelHi: "समर्पण", labelEn: "About", icon: Heart },
];

export function BottomNav() {
  const { lang, activeTab, setActiveTab } = useSanctuary();

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner">
        {NAV_ITEMS.map(({ id, labelHi, labelEn, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              id={`nav-tab-${id}`}
              type="button"
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => setActiveTab(id)}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={active ? 2.15 : 1.65} />
              <span>{lang === "hi" ? labelHi : labelEn}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
