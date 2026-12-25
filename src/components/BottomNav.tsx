"use client";

import { BookOpen, Compass, Home, Sparkles } from "lucide-react";
import { useSanctuary } from "@/context/SanctuaryContext";
import type { TabId } from "@/lib/types";

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "names", label: "1000 Names", icon: BookOpen },
  { id: "dhyana", label: "Dhyana", icon: Sparkles },
  { id: "progress", label: "Progress", icon: Compass },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = useSanctuary();

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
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
              <Icon size={20} strokeWidth={active ? 2.1 : 1.65} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
