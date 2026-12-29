"use client";

import { BookOpen, Compass, Heart, Home, Sparkles } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import type { TabId } from "@/lib/types";

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "names", label: "1000 Names", icon: BookOpen },
  { id: "dhyana", label: "Dhyana", icon: Sparkles },
  { id: "progress", label: "Progress", icon: Compass },
  { id: "about", label: "About", icon: Heart },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = useSanctuary();
  const activeIdx = Math.max(0, NAV_ITEMS.findIndex((n) => n.id === activeTab));

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner" style={{ position: "relative" }}>
        {/* Sliding Gold Bindu Indicator (GPU translateX only) */}
        <div
          aria-hidden="true"
          className="bottom-nav-bindu-track"
          style={{
            transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
          }}
        >
          <span className="bottom-nav-bindu-dot" />
        </div>

        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              id={`nav-tab-${id}`}
              type="button"
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => {
                if (id === "dhyana" && activeTab === "dhyana") {
                  window.dispatchEvent(new CustomEvent("sld-dhyana-reset"));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                  setActiveTab(id);
                }
              }}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={active ? 2.15 : 1.65} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
