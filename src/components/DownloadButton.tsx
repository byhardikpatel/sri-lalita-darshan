"use client";

import { useState } from "react";
import { Check, Download, Headphones, Loader2 } from "lucide-react";
import { downloadMediaFile } from "@/lib/download";

interface DownloadButtonProps {
  url: string;
  filename: string;
  label?: string;
  ariaLabel: string;
  variant?: "icon" | "pill";
  tone?: "light" | "dark";
  kind?: "default" | "audio" | "pdf";
  id?: string;
}

export function DownloadButton({
  url,
  filename,
  label,
  ariaLabel,
  variant = "icon",
  tone = "light",
  kind = "default",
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

  const renderIcon = () => {
    if (status === "loading") {
      return <Loader2 size={14} style={{ animation: "slowSpin 0.9s linear infinite" }} />;
    }
    if (status === "done") {
      return <Check size={14} />;
    }
    if (kind === "audio") {
      return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }} aria-hidden="true">
          <Headphones size={13} />
          <Download size={12} />
        </span>
      );
    }
    return <Download size={variant === "icon" ? 15 : 14} />;
  };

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
          padding: "8px 13px",
          fontSize: "0.78rem",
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
        {renderIcon()}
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
        width: kind === "audio" ? "auto" : 34,
        minWidth: 34,
        height: 34,
        padding: kind === "audio" ? "0 9px" : 0,
        borderRadius: 999,
        flexShrink: 0,
        borderColor:
          tone === "dark" ? "rgba(223,188,74,0.34)" : "rgba(201,158,64,0.42)",
        background:
          tone === "dark" ? "rgba(255,255,255,0.08)" : "var(--surface)",
        color:
          status === "done"
            ? "var(--gold)"
            : tone === "dark"
            ? "#F5D77A"
            : "var(--ink-2)",
      }}
    >
      {renderIcon()}
    </button>
  );
}
