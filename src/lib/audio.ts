export const BUNDLED_AUDIO_HI_MAX = 50;
export const BUNDLED_VIDEO_MAX = 5;

export function getAudioBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_AUDIO_BASE_URL ?? "";
  return raw.replace(/\/+$/, "");
}

export function isCdnConfigured(): boolean {
  return Boolean(getAudioBaseUrl());
}

export function hasBundledAudioHi(id: number): boolean {
  return id >= 1 && id <= BUNDLED_AUDIO_HI_MAX;
}

export function hasBundledVideo(id: number): boolean {
  return id >= 1 && id <= BUNDLED_VIDEO_MAX;
}

export function resolveAudioUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = getAudioBaseUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (base) return `${base}${normalized}`;

  // Serve bundled real Drive MP3s directly from /public when CDN is not yet attached
  const hiMatch = normalized.match(/^\/audio\/hi\/(\d{4})\.mp3$/);
  if (hiMatch && hasBundledAudioHi(Number(hiMatch[1]))) {
    return normalized;
  }
  if (normalized === "/audio/dhyana/keshadi_hi.mp3") {
    return normalized;
  }
  return "";
}

export function isVideoAvailableForName(item: { id: number; hasVideo?: boolean }): boolean {
  if (typeof item.hasVideo === "boolean") return item.hasVideo;
  return hasBundledVideo(item.id);
}

export function resolveVideoUrl(id: number, hasVideoFlag?: boolean): string {
  const allowed = typeof hasVideoFlag === "boolean" ? hasVideoFlag : hasBundledVideo(id);
  if (!allowed) return "";
  const code = String(id).padStart(4, "0");
  const base = getAudioBaseUrl();
  return base ? `${base}/video/hi/${code}.mp4` : `/video/hi/${code}.mp4`;
}

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
