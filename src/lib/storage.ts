import { CustomPlaylist, PersistedState } from "./types";

const STORAGE_KEY = "sri_lalita_darshan_v1";

export const DEFAULT_STATE: PersistedState = {
  lastReadId: 1,
  dailyBatchSize: 10,
  completedIds: [],
  bookmarks: [1, 62],
  recentlyPlayed: [1],
  notes: {},
  streakDays: 0,
  lastPracticeDate: "",
  customPlaylists: [],
  lang: "hi",
  theme: "light",
  fontScale: 1,
  playbackRate: 1,
  updatedAt: 0,
};

function sanitizeNumberList(val: unknown, fallback: number[]): number[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .map((x) => Number(x))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 1000);
}

function sanitizeNotes(val: unknown): Record<string, string> {
  if (!val || typeof val !== "object") return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof v === "string" && v.trim()) {
      out[k] = v.slice(0, 1200);
    }
  }
  return out;
}

function sanitizePlaylists(val: unknown): CustomPlaylist[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((p): p is CustomPlaylist => Boolean(p && typeof p === "object" && typeof (p as CustomPlaylist).id === "string"))
    .map((p) => ({
      id: p.id,
      name: String(p.name || "My Playlist").slice(0, 60),
      nameIds: sanitizeNumberList(p.nameIds, []),
      createdAt: typeof p.createdAt === "number" ? p.createdAt : Date.now(),
    }))
    .slice(0, 20);
}

export function loadPersistedState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      lastReadId:
        typeof parsed.lastReadId === "number" && parsed.lastReadId >= 1 && parsed.lastReadId <= 1000
          ? parsed.lastReadId
          : 1,
      completedIds: sanitizeNumberList(parsed.completedIds, []),
      bookmarks: sanitizeNumberList(parsed.bookmarks, [1, 62]),
      recentlyPlayed: sanitizeNumberList(parsed.recentlyPlayed, [1]).slice(0, 20),
      notes: sanitizeNotes(parsed.notes),
      streakDays: typeof parsed.streakDays === "number" && parsed.streakDays >= 0 ? parsed.streakDays : 0,
      lastPracticeDate: typeof parsed.lastPracticeDate === "string" ? parsed.lastPracticeDate : "",
      customPlaylists: sanitizePlaylists(parsed.customPlaylists),
      dailyBatchSize: parsed.dailyBatchSize === 25 ? 25 : 10,
      fontScale:
        typeof parsed.fontScale === "number"
          ? Math.min(1.4, Math.max(0.85, parsed.fontScale))
          : 1,
      playbackRate:
        typeof parsed.playbackRate === "number"
          ? Math.min(1.5, Math.max(0.75, parsed.playbackRate))
          : 1,
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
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

export function mergeSanctuaryStates(local: PersistedState, remote: Partial<PersistedState>): PersistedState {
  const completedIds = Array.from(
    new Set([...local.completedIds, ...sanitizeNumberList(remote.completedIds, [])])
  ).sort((a, b) => a - b);

  const bookmarks = Array.from(
    new Set([...local.bookmarks, ...sanitizeNumberList(remote.bookmarks, [])])
  ).sort((a, b) => a - b);

  const recentlyPlayed = Array.from(
    new Set([...local.recentlyPlayed, ...sanitizeNumberList(remote.recentlyPlayed, [])])
  ).slice(0, 20);

  const notes: Record<string, string> = {
    ...sanitizeNotes(remote.notes),
    ...local.notes,
  };

  const playlistMap = new Map<string, CustomPlaylist>();
  for (const pl of sanitizePlaylists(remote.customPlaylists)) {
    playlistMap.set(pl.id, pl);
  }
  for (const pl of local.customPlaylists) {
    playlistMap.set(pl.id, pl);
  }

  const remoteUpdated = typeof remote.updatedAt === "number" ? remote.updatedAt : 0;
  const localUpdated = typeof local.updatedAt === "number" ? local.updatedAt : 0;
  const preferRemote = remoteUpdated > localUpdated;

  return {
    ...local,
    lastReadId: preferRemote && typeof remote.lastReadId === "number" ? remote.lastReadId : local.lastReadId,
    completedIds,
    bookmarks,
    recentlyPlayed,
    notes,
    streakDays: Math.max(local.streakDays, typeof remote.streakDays === "number" ? remote.streakDays : 0),
    lastPracticeDate:
      (remote.lastPracticeDate || "") > (local.lastPracticeDate || "")
        ? String(remote.lastPracticeDate)
        : local.lastPracticeDate,
    customPlaylists: Array.from(playlistMap.values()).slice(0, 20),
    updatedAt: Math.max(localUpdated, remoteUpdated, Date.now()),
  };
}
