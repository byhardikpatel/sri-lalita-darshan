import { PersistedState } from "./types";

const STORAGE_KEY = "sri_lalita_darshan_v1";

export const DEFAULT_STATE: PersistedState = {
  lastReadId: 1,
  dailyBatchSize: 10,
  completedIds: [],
  bookmarks: [1, 62],
  lang: "hi",
  theme: "light",
  fontScale: 1,
  playbackRate: 1,
};

export function loadPersistedState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [1, 62],
      dailyBatchSize: parsed.dailyBatchSize === 25 ? 25 : 10,
      fontScale:
        typeof parsed.fontScale === "number"
          ? Math.min(1.4, Math.max(0.85, parsed.fontScale))
          : 1,
      playbackRate:
        typeof parsed.playbackRate === "number"
          ? Math.min(1.5, Math.max(0.75, parsed.playbackRate))
          : 1,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota issues
  }
}
