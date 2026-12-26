"use client";

import { useEffect, useRef } from "react";
import { useSanctuary } from "@/context/SanctuaryContext";

/**
 * Lightweight 60fps scroll polish:
 * 1. Updates a subtle 2.5px crimson-to-gold reading progress bar at the top of the viewport.
 * 2. Gently reveals `.reveal-on-scroll` cards as they enter the viewport (IntersectionObserver).
 */
export function ScrollEnhancer() {
  const { activeTab } = useSanctuary();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      if (!barRef.current) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 40 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      barRef.current.style.transform = `scaleX(${pct / 100})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -30px 0px", threshold: 0.06 }
    );

    const observeAll = () => {
      const nodes = document.querySelectorAll<HTMLElement>(".reveal-on-scroll:not(.is-visible)");
      nodes.forEach((el) => observer.observe(el));
    };

    observeAll();
    // Watch for view/sub-section changes inside main content
    const mutation = new MutationObserver(() => {
      observeAll();
      onScroll();
    });
    const main = document.querySelector("main");
    if (main) {
      mutation.observe(main, { childList: true, subtree: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
      mutation.disconnect();
    };
  }, [activeTab]);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div ref={barRef} className="scroll-progress-bar" />
    </div>
  );
}
