"use client";

import { useEffect, useRef } from "react";

interface Ember {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  swayAmp: number;
  swaySpeed: number;
  alpha: number;
  maxAlpha: number;
}

export interface GoldenEmbersCanvasProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Lightweight HTML5 Canvas 2D Diya-Ember Particles:
 * - 20 particles on mobile (<768px), 32 on desktop
 * - DPR capped at 2 for crispness without GPU overhead
 * - Auto-paused when tab hidden (visibilitychange) or off-screen (IntersectionObserver)
 * - Zero particles under prefers-reduced-motion: reduce
 */
export function GoldenEmbersCanvas({ className = "", style }: GoldenEmbersCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let isInViewport = true;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let embers: Ember[] = [];

    const createEmber = (randomY: boolean): Ember => ({
      x: Math.random() * Math.max(1, width),
      y: randomY ? Math.random() * Math.max(1, height) : height + 8 + Math.random() * 24,
      r: 1.4 + Math.random() * 2.4,
      vy: 0.16 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 6 + Math.random() * 14,
      swaySpeed: 0.008 + Math.random() * 0.01,
      alpha: 0,
      maxAlpha: 0.24 + Math.random() * 0.36,
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = window.innerWidth < 768 ? 20 : 32;
      if (embers.length !== targetCount) {
        embers = Array.from({ length: targetCount }, () => createEmber(true));
      }
    };

    resize();

    const tick = () => {
      rafId = 0;
      if (!isVisible || !isInViewport) return;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y -= e.vy;
        e.phase += e.swaySpeed;

        const progress = 1 - e.y / Math.max(1, height);
        const fadeIn = Math.min(1, progress * 5);
        const fadeOut = Math.min(1, (1 - progress) * 3.5);
        e.alpha = Math.max(0, e.maxAlpha * fadeIn * fadeOut);

        if (e.y < -10) {
          embers[i] = createEmber(false);
          continue;
        }

        const drawX = e.x + Math.sin(e.phase) * e.swayAmp;
        const grad = ctx.createRadialGradient(drawX, e.y, 0, drawX, e.y, e.r * 2.6);
        grad.addColorStop(0, `rgba(247, 215, 136, ${e.alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(255, 168, 52, ${(e.alpha * 0.55).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 168, 52, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, e.y, e.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId && isVisible && isInViewport) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisChange = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible) start();
      else stop();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewport = entries.some((entry) => entry.isIntersecting);
        if (isInViewport) start();
        else stop();
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisChange);
    start();

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
