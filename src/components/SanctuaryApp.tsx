"use client";

import { SanctuaryProvider, useSanctuary } from "@/context/SanctuaryContext";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";
import { MiniPlayer } from "./MiniPlayer";
import { FocusPlayerSheet } from "./FocusPlayerSheet";
import { NameDetailSheet } from "./NameDetailSheet";
import { AboutSheet } from "./AboutSheet";
import { ScrollEnhancer } from "./ScrollEnhancer";
import { HomeView } from "./HomeView";
import { NamesView } from "./NamesView";
import { DhyanaView } from "./DhyanaView";
import { ProgressView } from "./ProgressView";
import { AboutView } from "./AboutView";

function SanctuaryShell() {
  const { activeTab, jumpNotice } = useSanctuary();

  return (
    <div className="app-shell" data-section={activeTab} data-scroll-stage="0">
      {/* Living Scroll-Reactive Sacred Background (3 Cross-Fading Darshans + Aura Shift) */}
      <div className="ambient-backdrop" aria-hidden="true">
        <img
          src="/images/maa-lalita-darshan.jpg"
          alt=""
          className="ambient-photo ambient-stage-0"
        />
        <img
          src="/images/maa-lalita-lotus.jpg"
          alt=""
          className="ambient-photo ambient-stage-1"
        />
        <img
          src="/images/sri-chakra-dawn.jpg"
          alt=""
          className="ambient-photo ambient-stage-2"
        />
        <div className="scroll-aura-layer" />

        <svg
          className="ambient-mandala"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="94" stroke="var(--gold)" strokeWidth="0.8" />
          <circle cx="100" cy="100" r="76" stroke="var(--crimson)" strokeWidth="0.7" />
          <circle cx="100" cy="100" r="56" stroke="var(--gold)" strokeWidth="0.7" />
          <polygon points="100,18 172,142 28,142" stroke="var(--gold)" strokeWidth="0.9" fill="none" />
          <polygon points="100,182 28,58 172,58" stroke="var(--crimson)" strokeWidth="0.9" fill="none" />
          <polygon points="100,38 156,134 44,134" stroke="var(--gold)" strokeWidth="0.7" fill="none" />
          <polygon points="100,162 44,66 156,66" stroke="var(--crimson)" strokeWidth="0.7" fill="none" />
          <circle cx="100" cy="100" r="5" fill="var(--gold)" />
        </svg>
      </div>

      <ScrollEnhancer />
      <TopBar />

      <main className="main-content">
        {activeTab === "home" && <HomeView />}
        {activeTab === "names" && <NamesView />}
        {activeTab === "dhyana" && <DhyanaView />}
        {activeTab === "progress" && <ProgressView />}
        {activeTab === "about" && <AboutView />}
      </main>

      {jumpNotice && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 74,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 90,
            background: "var(--ink)",
            color: "var(--surface-solid)",
            padding: "9px 18px",
            borderRadius: 999,
            fontSize: "0.82rem",
            fontWeight: 600,
            boxShadow: "var(--shadow-float)",
            whiteSpace: "nowrap",
          }}
        >
          {jumpNotice}
        </div>
      )}

      <MiniPlayer />
      <BottomNav />
      <NameDetailSheet />
      <FocusPlayerSheet />
      <AboutSheet />
    </div>
  );
}

export function SanctuaryApp() {
  return (
    <SanctuaryProvider>
      <SanctuaryShell />
    </SanctuaryProvider>
  );
}
