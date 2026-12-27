"use client";

import { useState } from "react";
import { Check, Download, Loader2 } from "lucide-react";
import { downloadMediaFile } from "@/lib/download";

interface DownloadButtonProps {
  url: string;
  filename: string;
  label?: string;
  ariaLabel: string;
  variant?: "icon" | "pill";
  tone?: "light" | "dark";
  id?: string;
}

export function DownloadButton({
  url,
  filename,
  label,
  ariaLabel,
  variant = "icon",
  tone = "light",
  id,
}: DownloadButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  if (!url) return null;

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (status === "loading") return;
    setStatus("loading");
    await downloadMediaFile(url, filename);
    setStatus("done");
    window.setTimeout(() => setStatus("idle"), 1500);
  };

  const iconEl =
    status === "loading" ? (
      <Loader2 size={variant === "icon" ? 15 : 14} style={{ animation: "slowSpin 0.9s linear infinite" }} />
    ) : status === "done" ? (
      <Check size={variant === "icon" ? 15 : 14} />
    ) : (
      <Download size={variant === "icon" ? 15 : 14} />
    );

  if (variant === "pill") {
    return (
      <button
        type="button"
        id={id}
        onClick={handleClick}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="btn-secondary"
        style={{
          padding: "8px 14px",
          fontSize: "0.8rem",
          borderColor:
            tone === "dark" ? "rgba(223,188,74,0.42)" : "rgba(201,158,64,0.45)",
          background:
            tone === "dark" ? "rgba(255,255,255,0.08)" : undefined,
          color:
            status === "done"
              ? "var(--gold)"
              : tone === "dark"
              ? "#F5D77A"
              : "var(--ink)",
          whiteSpace: "nowrap",
        }}
      >
        {iconEl}
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      id={id}
      onClick={handleClick}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="icon-btn"
      style={{
        width: 34,
        height: 34,
        flexShrink: 0,
        borderColor:
          tone === "dark" ? "rgba(223,188,74,0.32)" : "rgba(201,158,64,0.35)",
        background:
          tone === "dark" ? "rgba(255,255,255,0.07)" : "var(--surface)",
        color:
          status === "done"
            ? "var(--gold)"
            : tone === "dark"
            ? "#F5D77A"
            : "var(--ink-2)",
      }}
    >
      {iconEl}
    </button>
  );
}
