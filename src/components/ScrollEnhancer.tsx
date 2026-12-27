"use client";

import { useEffect, useRef } from "react";
import { useSanctuary } from "@/context/SanctuaryContext";

/**
 * 60fps Living Sanctuary Scroll Engine:
 * 1. Updates top crimson-to-gold reading progress hairline.
 * 2. Smoothly shifts background sacred artwork stage (0 -> 1 -> 2) & aura tint on scroll.
 * 3. Rotates the ambient Sri Yantra mandala gently with scroll depth.
 * 4. Reveals `.reveal-on-scroll` cards with silky fade-and-glide.
 */
export function ScrollEnhancer() {
  const { activeTab } = useSanctuary();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let mutateRafId = 0;
    const shell = document.querySelector<HTMLElement>(".app-shell");

    const updateOnScroll = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = doc.scrollHeight - window.innerHeight > 40 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (shell) {
        const stage = ratio < 0.30 ? "0" : ratio < 0.66 ? "1" : "2";
        if (shell.dataset.scrollStage !== stage) {
          shell.dataset.scrollStage = stage;
        }
        shell.style.setProperty("--mandala-rot", `${(ratio * 110).toFixed(1)}deg`);
        shell.style.setProperty("--bg-parallax", `${(-ratio * 26).toFixed(1)}px`);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateOnScroll);
    };

    updateOnScroll();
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
      { rootMargin: "0px 0px -24px 0px", threshold: 0.05 }
    );

    const observeAll = () => {
      mutateRafId = 0;
      const nodes = document.querySelectorAll<HTMLElement>(".reveal-on-scroll:not(.is-visible)");
      nodes.forEach((el) => observer.observe(el));
      onScroll();
    };

    observeAll();
    const mutation = new MutationObserver(() => {
      if (!mutateRafId) {
        mutateRafId = window.requestAnimationFrame(observeAll);
      }
    });
    const main = document.querySelector("main");
    if (main) {
      mutation.observe(main, { childList: true, subtree: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (mutateRafId) window.cancelAnimationFrame(mutateRafId);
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
