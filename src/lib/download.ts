"use client";

import { getAudioBaseUrl } from "./audio";

/**
 * Resolve any R2/CDN asset path (audio, video, or PDF) to its full public URL.
 */
export function resolveAssetUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = getAudioBaseUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return base ? `${base}${normalized}` : normalized;
}

/**
 * Download a single media or PDF file cleanly via Blob without navigating away.
 * Falls back gracefully to opening in a new tab if CORS blocks fetch.
 */
export async function downloadMediaFile(url: string, filename: string): Promise<boolean> {
  if (typeof window === "undefined" || !url) return false;
  const resolved = resolveAssetUrl(url);
  if (!resolved) return false;

  try {
    const res = await fetch(resolved, { mode: "cors" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    return true;
  } catch {
    window.open(resolved, "_blank", "noopener,noreferrer");
    return true;
  }
}
