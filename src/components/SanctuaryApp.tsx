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
      {/* Calm, Eye-Friendly Dual Rotating Sacred Sri Chakras (Zero Blurry Photos!) */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="scroll-aura-layer" />

        {/* Left Side: Authentic Sri Chakra continuously rotating softly */}
        <img
          src="/images/sri-chakra-logo.webp"
          alt=""
          className="ambient-srichakra-left"
        />

        {/* Right Side: Authentic Sri Chakra rotating gently with scroll */}
        <img
          src="/images/sri-chakra-logo.webp"
          alt=""
          className="ambient-mandala"
        />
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
