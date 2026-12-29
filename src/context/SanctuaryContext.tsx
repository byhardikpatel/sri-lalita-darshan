"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { User } from "firebase/auth";
import {
  DHYANA_DATA,
  NAMES_DATA,
  ensureDhyanaLoaded,
  ensureNamesLoaded,
  getNameById,
} from "@/lib/data";
import {
  DEFAULT_STATE,
  loadPersistedState,
  mergeSanctuaryStates,
  savePersistedState,
} from "@/lib/storage";
import { hasBundledAudioHi, isCdnConfigured, resolveAudioUrl } from "@/lib/audio";
import {
  isFirebaseConfigured,
  loadCloudSyncState,
  saveCloudSyncState,
  signInWithGoogleOptional,
  signOutOptional,
  subscribeAuth,
} from "@/lib/firebase";
import { tanpura } from "@/lib/tanpura";
import type {
  AudioTrack,
  CustomPlaylist,
  Language,
  PersistedState,
  SleepTimerOption,
  TabId,
  ThemeMode,
} from "@/lib/types";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function computeStreakUpdate(prev: PersistedState): { streakDays: number; lastPracticeDate: string } {
  const today = getTodayIso();
  if (prev.lastPracticeDate === today) {
    return { streakDays: Math.max(1, prev.streakDays), lastPracticeDate: today };
  }
  if (prev.lastPracticeDate === getYesterdayIso()) {
    return { streakDays: prev.streakDays + 1, lastPracticeDate: today };
  }
  return { streakDays: 1, lastPracticeDate: today };
}

interface SanctuaryContextValue {
  hydrated: boolean;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  fontScale: number;
  setFontScale: (v: number) => void;
  lastReadId: number;
  dailyBatchSize: 10 | 25;
  setDailyBatchSize: (size: 10 | 25) => void;
  completedIds: number[];
  toggleCompleted: (id: number) => void;
  markVisited: (id: number) => void;
  bookmarks: number[];
  toggleBookmark: (id: number) => void;
  recentlyPlayed: number[];
  notes: Record<string, string>;
  setNote: (id: number, text: string) => void;
  streakDays: number;
  customPlaylists: CustomPlaylist[];
  createPlaylist: (name: string, nameIds: number[]) => void;
  deletePlaylist: (id: string) => void;
  addNameToPlaylist: (playlistId: string, nameId: number) => void;
  playPlaylist: (nameIds: number[]) => void;
  selectedNameId: number | null;
  preferredMediaMode: "audio" | "video";
  openNameDetail: (id: number, mode?: "audio" | "video") => void;
  closeNameDetail: () => void;
  // Audio player
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  isPreviewMode: boolean;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  playNameSanskrit: (id: number) => void;
  playNameMeaning: (id: number) => void;
  playFromHere: (startId: number) => void;
  playDhyanaAudio: (kind: string) => void;
  playCustomTrack: (track: AudioTrack) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  seekTo: (sec: number) => void;
  skipBy: (deltaSec: number) => void;
  pauseMainAudio: () => void;
  closePlayer: () => void;
  getAudioElement: () => HTMLAudioElement | null;
  // Spotify-grade Queue & Sleep Timer
  queue: number[];
  addToQueue: (id: number) => void;
  removeFromQueue: (idx: number) => void;
  clearQueue: () => void;
  sleepTimer: SleepTimerOption;
  sleepRemainingSec: number | null;
  setSleepTimer: (opt: SleepTimerOption) => void;
  // Focus + Tanpura + About
  focusOpen: boolean;
  setFocusOpen: (open: boolean) => void;
  aboutOpen: boolean;
  setAboutOpen: (open: boolean) => void;
  tanpuraOn: boolean;
  toggleTanpura: () => void;
  tanpuraVolume: number;
  setTanpuraVolume: (v: number) => void;
  // Optional Firebase Cloud Sync (100% optional, zero login wall)
  firebaseReady: boolean;
  cloudUser: { uid: string; email: string | null; displayName: string | null } | null;
  cloudSyncStatus: "idle" | "syncing" | "synced" | "error";
  signInForSync: () => Promise<void>;
  signOutForSync: () => Promise<void>;
  // Notice toast
  jumpNotice: string | null;
}

interface AudioProgressValue {
  currentTime: number;
  duration: number;
}

const SanctuaryContext = createContext<SanctuaryContextValue | null>(null);
const AudioProgressContext = createContext<AudioProgressValue>({
  currentTime: 0,
  duration: 12,
});

const VALID_TABS: TabId[] = ["home", "names", "dhyana", "progress", "about"];

function readTabFromUrlOrSession(): TabId {
  if (typeof window === "undefined") return "home";
  const rawHash = window.location.hash.replace(/^#/, "").toLowerCase();
  if (rawHash.startsWith("dhyana")) return "dhyana";
  const hash = rawHash as TabId;
  if (VALID_TABS.includes(hash)) return hash;
  try {
    const saved = window.sessionStorage.getItem("sld_active_tab") as TabId | null;
    if (saved && VALID_TABS.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return "home";
}

export function SanctuaryProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [persisted, setPersisted] = useState<PersistedState>(DEFAULT_STATE);
  const [activeTabState, setActiveTabState] = useState<TabId>("home");
  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem("sld_active_tab", tab);
      } catch {
        // ignore
      }
      const nextUrl = tab === "home" ? window.location.pathname + window.location.search : `#${tab}`;
      if (window.location.hash.replace(/^#/, "") !== (tab === "home" ? "" : tab)) {
        window.history.pushState(null, "", nextUrl);
      }
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);
  const activeTab = activeTabState;

  const [selectedNameId, setSelectedNameId] = useState<number | null>(null);
  const [preferredMediaMode, setPreferredMediaMode] = useState<"audio" | "video">("audio");

  // Audio state
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(!isCdnConfigured());
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(12);
  const [focusOpen, setFocusOpenState] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Refs for hardware Back button overlay dismissal (keeps audio playing uninterrupted!)
  const focusOpenRef = useRef(false);
  const selectedNameIdRef = useRef<number | null>(null);
  const pushedFocusHistoryRef = useRef(false);
  const pushedDetailHistoryRef = useRef(false);
  const suppressNextPopRef = useRef(false);

  const setFocusOpen = useCallback((open: boolean) => {
    if (open) {
      if (!focusOpenRef.current) {
        focusOpenRef.current = true;
        setFocusOpenState(true);
        if (typeof window !== "undefined" && !pushedFocusHistoryRef.current) {
          window.history.pushState({ sldOverlay: "focus" }, "", window.location.href);
          pushedFocusHistoryRef.current = true;
        }
      }
    } else {
      if (focusOpenRef.current) {
        focusOpenRef.current = false;
        setFocusOpenState(false);
        if (typeof window !== "undefined" && pushedFocusHistoryRef.current) {
          pushedFocusHistoryRef.current = false;
          suppressNextPopRef.current = true;
          window.history.back();
        }
      } else {
        setFocusOpenState(false);
      }
    }
  }, []);

  // Restore active tab on reload & keep browser Back/Forward in sync (overlays intercept Back first!)
  useEffect(() => {
    const initial = readTabFromUrlOrSession();
    if (initial !== "home") {
      setActiveTabState(initial);
    }
    const onPopState = () => {
      if (suppressNextPopRef.current) {
        suppressNextPopRef.current = false;
        return;
      }
      // 1. Hardware Back while FocusPlayerSheet is open: minimize overlay ONLY (audio keeps playing!)
      if (focusOpenRef.current) {
        pushedFocusHistoryRef.current = false;
        focusOpenRef.current = false;
        setFocusOpenState(false);
        return;
      }
      // 2. Hardware Back while NameDetailSheet is open: minimize sheet ONLY (audio keeps playing!)
      if (selectedNameIdRef.current !== null) {
        pushedDetailHistoryRef.current = false;
        selectedNameIdRef.current = null;
        setSelectedNameId(null);
        return;
      }
      const rawHash = window.location.hash.replace(/^#/, "").toLowerCase();
      if (rawHash.startsWith("dhyana")) {
        setActiveTabState("dhyana");
        return;
      }
      const hash = rawHash as TabId;
      setActiveTabState(VALID_TABS.includes(hash) ? hash : "home");
    };
    const onHashChange = () => {
      const rawHash = window.location.hash.replace(/^#/, "").toLowerCase();
      if (rawHash.startsWith("dhyana")) {
        setActiveTabState("dhyana");
        return;
      }
      const hash = rawHash as TabId;
      setActiveTabState(VALID_TABS.includes(hash) ? hash : "home");
    };
    const onOpenCreator = () => {
      try {
        window.sessionStorage.setItem("sld_scroll_creator", "1");
      } catch {
        // ignore
      }
      setActiveTabState("about");
      if (window.location.hash.replace(/^#/, "") !== "about") {
        window.history.pushState(null, "", "#about");
      }
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent("sld-spotlight-creator"));
      }, 90);
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("sld-open-creator", onOpenCreator);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("sld-open-creator", onOpenCreator);
    };
  }, []);
  const [tanpuraOn, setTanpuraOn] = useState(false);
  const [tanpuraVolume, setTanpuraVolumeState] = useState(0.08);
  const [jumpNotice, setJumpNotice] = useState<string | null>(null);

  // Up Next Queue & Sleep Timer
  const [queue, setQueue] = useState<number[]>([]);
  const [sleepTimer, setSleepTimerState] = useState<SleepTimerOption>("off");
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);

  // Optional Firebase Sync State
  const firebaseReady = isFirebaseConfigured();
  const [cloudUser, setCloudUser] = useState<{ uid: string; email: string | null; displayName: string | null } | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const trackRef = useRef<AudioTrack | null>(null);
  const langRef = useRef<Language>("hi");
  const queueRef = useRef<number[]>([]);
  const sleepTimerRef = useRef<SleepTimerOption>("off");
  const playNextRef = useRef<() => void>(() => {});
  const playPrevRef = useRef<() => void>(() => {});
  const skipByRef = useRef<(d: number) => void>(() => {});
  const seekToRef = useRef<(s: number) => void>(() => {});
  const cloudSyncDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    trackRef.current = currentTrack;
  }, [currentTrack]);

  useEffect(() => {
    langRef.current = persisted.lang;
  }, [persisted.lang]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    sleepTimerRef.current = sleepTimer;
  }, [sleepTimer]);

  // Idle-prefetch full 1,000 names & Dhyana JSON strictly AFTER window load + idle (zero LCP contention)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefetch = () => {
      ensureNamesLoaded();
      ensureDhyanaLoaded();
    };
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    let idleId: number | null = null;
    let timerId: number | null = null;
    const schedule = () => {
      if (ric) idleId = ric(prefetch, { timeout: 1500 });
      else timerId = window.setTimeout(prefetch, 400);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idleId !== null) cic?.(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  // Load persisted settings on mount & register Service Worker
  useEffect(() => {
    const loaded = loadPersistedState();
    setPersisted(loaded);
    document.documentElement.setAttribute("data-theme", loaded.theme);
    document.documentElement.style.setProperty("--font-scale", String(loaded.fontScale));
    setHydrated(true);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Persist changes locally + optional debounced cloud sync
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState(persisted);
    document.documentElement.setAttribute("data-theme", persisted.theme);
    document.documentElement.style.setProperty("--font-scale", String(persisted.fontScale));

    if (cloudUser?.uid) {
      if (cloudSyncDebounceRef.current) window.clearTimeout(cloudSyncDebounceRef.current);
      cloudSyncDebounceRef.current = window.setTimeout(() => {
        setCloudSyncStatus("syncing");
        saveCloudSyncState(cloudUser.uid, persisted).then((ok) => {
          setCloudSyncStatus(ok ? "synced" : "error");
        });
      }, 1500);
    }
  }, [persisted, hydrated, cloudUser]);

  // Subscribe to optional Firebase Auth (never blocks or forces login)
  useEffect(() => {
    if (!firebaseReady) return;
    const unsub = subscribeAuth(async (user: User | null) => {
      if (!user) {
        setCloudUser(null);
        setCloudSyncStatus("idle");
        return;
      }
      setCloudUser({ uid: user.uid, email: user.email, displayName: user.displayName });
      setCloudSyncStatus("syncing");
      const remote = await loadCloudSyncState(user.uid);
      if (remote) {
        setPersisted((local) => {
          const merged = mergeSanctuaryStates(local, remote);
          savePersistedState(merged);
          saveCloudSyncState(user.uid, merged).catch(() => {});
          return merged;
        });
      } else {
        setPersisted((local) => {
          saveCloudSyncState(user.uid, local).catch(() => {});
          return local;
        });
      }
      setCloudSyncStatus("synced");
    });
    return unsub;
  }, [firebaseReady]);

  const noticeTimerRef = useRef<number | null>(null);
  const lastTimeUpdateRef = useRef<number>(0);
  const lastMediaPosSyncRef = useRef<number>(0);
  const durationRef = useRef<number>(12);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (previewTimerRef.current) window.clearInterval(previewTimerRef.current);
      if (cloudSyncDebounceRef.current) window.clearTimeout(cloudSyncDebounceRef.current);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      tanpura.stop();
    };
  }, []);

  const stopPreviewTimer = useCallback(() => {
    if (previewTimerRef.current) {
      window.clearInterval(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const showNotice = useCallback((msg: string) => {
    setJumpNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setJumpNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepTimer === "off" || sleepTimer === "chapter") {
      setSleepRemainingSec(null);
      return;
    }
    const total = Number(sleepTimer) * 60;
    setSleepRemainingSec(total);
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(id);
          audioRef.current?.pause();
          stopPreviewTimer();
          setIsPlaying(false);
          setSleepTimerState("off");
          showNotice("Sleep timer ended — audio paused peacefully");
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepTimer, stopPreviewTimer, showNotice]);

  const setSleepTimer = useCallback(
    (opt: SleepTimerOption) => {
      setSleepTimerState(opt);
      if (opt === "off") showNotice("Sleep timer turned off");
      else if (opt === "chapter") showNotice("Will pause after this chapter");
      else showNotice(`Sleep timer set for ${opt} min`);
    },
    [showNotice]
  );

  const updateMediaSession = useCallback(
    (track: AudioTrack, playing: boolean) => {
      if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.subtitle || "Sri Lalita Darshan",
          album: "Sri Lalita Sahasranama",
          artwork: [
            { src: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/images/icon-512.png", sizes: "512x512", type: "image/png" },
          ],
        });
        navigator.mediaSession.playbackState = playing ? "playing" : "paused";
        navigator.mediaSession.setActionHandler("play", () => {
          audioRef.current?.play().catch(() => {});
          setIsPlaying(true);
        });
        navigator.mediaSession.setActionHandler("pause", () => {
          audioRef.current?.pause();
          stopPreviewTimer();
          setIsPlaying(false);
        });
        navigator.mediaSession.setActionHandler("nexttrack", () => playNextRef.current());
        navigator.mediaSession.setActionHandler("previoustrack", () => playPrevRef.current());
        navigator.mediaSession.setActionHandler("seekbackward", (d) =>
          skipByRef.current(-(d.seekOffset || 10))
        );
        navigator.mediaSession.setActionHandler("seekforward", (d) =>
          skipByRef.current(d.seekOffset || 10)
        );
        navigator.mediaSession.setActionHandler("seekto", (d) => {
          if (typeof d.seekTime === "number") seekToRef.current(d.seekTime);
        });
      } catch {
        // Ignore on unsupported browsers
      }
    },
    [stopPreviewTimer]
  );

  const recordRecentlyPlayed = useCallback((nameId?: number) => {
    if (!nameId) return;
    setPersisted((prev) => {
      const nextRecent = [nameId, ...prev.recentlyPlayed.filter((x) => x !== nameId)].slice(0, 16);
      const streak = computeStreakUpdate(prev);
      return {
        ...prev,
        lastReadId: nameId,
        recentlyPlayed: nextRecent,
        streakDays: streak.streakDays,
        lastPracticeDate: streak.lastPracticeDate,
        updatedAt: Date.now(),
      };
    });
  }, []);

  const startTrack = useCallback(
    (track: AudioTrack) => {
      stopPreviewTimer();
      setCurrentTrack(track);
      setCurrentTime(0);
      if (track.nameId) recordRecentlyPlayed(track.nameId);

      const url = resolveAudioUrl(track.src);
      if (url && audioRef.current) {
        setIsPreviewMode(false);
        audioRef.current.src = url;
        audioRef.current.playbackRate = persisted.playbackRate;
        audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
            updateMediaSession(track, true);
            // Preload next queued or sequential track for smooth lock-screen transitions
            if (track.continuous && preloadAudioRef.current) {
              const nextId =
                queueRef.current.length > 0
                  ? queueRef.current[0]
                  : track.nameId
                  ? (track.nameId % NAMES_DATA.length) + 1
                  : null;
              const nextItem = nextId ? getNameById(nextId) : undefined;
              if (nextItem) {
                const nextUrl = resolveAudioUrl(nextItem.audio.hi);
                if (nextUrl) {
                  preloadAudioRef.current.src = nextUrl;
                  preloadAudioRef.current.load();
                }
              }
            }
          })
          .catch(() => {
            setIsPreviewMode(true);
            const fallbackDur = track.durationHintSec ?? 12;
            setDuration(fallbackDur);
            setIsPlaying(true);
            updateMediaSession(track, true);
            previewTimerRef.current = window.setInterval(() => {
              setCurrentTime((prev) => {
                if (prev + 0.5 >= fallbackDur) {
                  stopPreviewTimer();
                  if (sleepTimerRef.current === "chapter") {
                    setSleepTimerState("off");
                    setIsPlaying(false);
                  } else if (track.continuous && (track.nameId || queueRef.current.length > 0)) {
                    playNextRef.current();
                  } else {
                    setIsPlaying(false);
                  }
                  return fallbackDur;
                }
                return prev + 0.5;
              });
            }, 500);
          });
      } else {
        setIsPreviewMode(true);
        const fallbackDur = track.durationHintSec ?? 10;
        setDuration(fallbackDur);
        setIsPlaying(true);
        updateMediaSession(track, true);

        if (typeof window !== "undefined" && "speechSynthesis" in window && track.fallbackText) {
          try {
            const utter = new SpeechSynthesisUtterance(track.fallbackText);
            utter.lang = track.fallbackLang ?? "hi-IN";
            utter.rate = Math.max(0.75, persisted.playbackRate * 0.88);
            window.speechSynthesis.speak(utter);
          } catch {}
        }

        previewTimerRef.current = window.setInterval(() => {
          setCurrentTime((prev) => {
            if (prev + 0.25 >= fallbackDur) {
              stopPreviewTimer();
              if (sleepTimerRef.current === "chapter") {
                setSleepTimerState("off");
                setIsPlaying(false);
              } else if (track.continuous && (track.nameId || queueRef.current.length > 0)) {
                window.setTimeout(() => playNextRef.current(), 250);
              } else {
                setIsPlaying(false);
              }
              return fallbackDur;
            }
            return prev + 0.25;
          });
        }, 250);
      }
    },
    [persisted.playbackRate, recordRecentlyPlayed, stopPreviewTimer, updateMediaSession]
  );

  const markVisited = useCallback((id: number) => {
    setPersisted((prev) => {
      const nextRecent = [id, ...prev.recentlyPlayed.filter((x) => x !== id)].slice(0, 16);
      return {
        ...prev,
        lastReadId: id,
        recentlyPlayed: nextRecent,
        updatedAt: Date.now(),
      };
    });
  }, []);

  const toggleCompleted = useCallback((id: number) => {
    setPersisted((prev) => {
      const exists = prev.completedIds.includes(id);
      const streak = !exists ? computeStreakUpdate(prev) : { streakDays: prev.streakDays, lastPracticeDate: prev.lastPracticeDate };
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((x) => x !== id)
          : [...prev.completedIds, id].sort((a, b) => a - b),
        streakDays: streak.streakDays,
        lastPracticeDate: streak.lastPracticeDate,
        updatedAt: Date.now(),
      };
    });
  }, []);

  const toggleBookmark = useCallback(
    (id: number) => {
      setPersisted((prev) => {
        const exists = prev.bookmarks.includes(id);
        showNotice(exists ? "Removed from bookmarks" : "Saved to bookmarks");
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((x) => x !== id)
            : [...prev.bookmarks, id].sort((a, b) => a - b),
          updatedAt: Date.now(),
        };
      });
    },
    [showNotice]
  );

  const setNote = useCallback((id: number, text: string) => {
    setPersisted((prev) => {
      const nextNotes = { ...prev.notes };
      const clean = text.trim();
      if (clean) nextNotes[String(id)] = text.slice(0, 1200);
      else delete nextNotes[String(id)];
      return { ...prev, notes: nextNotes, updatedAt: Date.now() };
    });
  }, []);

  const createPlaylist = useCallback(
    (name: string, nameIds: number[]) => {
      const cleanName = name.trim().slice(0, 60);
      if (!cleanName) return;
      const pl: CustomPlaylist = {
        id: `pl-${Date.now()}`,
        name: cleanName,
        nameIds: Array.from(new Set(nameIds)).slice(0, 100),
        createdAt: Date.now(),
      };
      setPersisted((prev) => ({
        ...prev,
        customPlaylists: [pl, ...prev.customPlaylists].slice(0, 20),
        updatedAt: Date.now(),
      }));
      showNotice(`Created playlist "${cleanName}"`);
    },
    [showNotice]
  );

  const deletePlaylist = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      customPlaylists: prev.customPlaylists.filter((p) => p.id !== id),
      updatedAt: Date.now(),
    }));
  }, []);

  const addNameToPlaylist = useCallback(
    (playlistId: string, nameId: number) => {
      setPersisted((prev) => ({
        ...prev,
        customPlaylists: prev.customPlaylists.map((p) =>
          p.id === playlistId && !p.nameIds.includes(nameId)
            ? { ...p, nameIds: [...p.nameIds, nameId] }
            : p
        ),
        updatedAt: Date.now(),
      }));
      showNotice("Added to playlist");
    },
    [showNotice]
  );

  const openNameDetail = useCallback(
    (id: number, mode: "audio" | "video" = "audio") => {
      ensureNamesLoaded();
      setPreferredMediaMode(mode);
      if (selectedNameIdRef.current === null && typeof window !== "undefined" && !pushedDetailHistoryRef.current) {
        window.history.pushState({ sldOverlay: "detail" }, "", window.location.href);
        pushedDetailHistoryRef.current = true;
      }
      selectedNameIdRef.current = id;
      setSelectedNameId(id);
      markVisited(id);
    },
    [markVisited]
  );

  const closeNameDetail = useCallback(() => {
    if (selectedNameIdRef.current !== null) {
      selectedNameIdRef.current = null;
      setSelectedNameId(null);
      if (typeof window !== "undefined" && pushedDetailHistoryRef.current) {
        pushedDetailHistoryRef.current = false;
        suppressNextPopRef.current = true;
        window.history.back();
      }
    } else {
      setSelectedNameId(null);
    }
  }, []);

  const playNameSanskrit = useCallback(
    (id: number) => {
      const item = getNameById(id);
      if (!item) return;
      markVisited(id);
      const useRealOrus = isCdnConfigured() || hasBundledAudioHi(id);
      startTrack({
        id: useRealOrus ? `hi-orus-${id}` : `sa-${id}`,
        kind: "name-sa",
        nameId: id,
        title: `${item.id}. ${item.sanskrit}`,
        subtitle: useRealOrus ? "Hindi Audio (Name + Meaning)" : "Sanskrit Pronunciation",
        src: useRealOrus ? item.audio.hi : item.audio.sa,
        fallbackText: item.sanskrit,
        fallbackLang: "hi-IN",
        durationHintSec: 5,
      });
    },
    [markVisited, startTrack]
  );

  const playNameMeaning = useCallback(
    (id: number) => {
      const item = getNameById(id);
      if (!item) return;
      markVisited(id);
      const isHi = langRef.current === "hi";
      // All 1,000 Orus Hindi MP3s live on Cloudflare R2; play original Orus Hindi audio cleanly in both languages
      const useRealOrus = isCdnConfigured() || hasBundledAudioHi(id);
      startTrack({
        id: `meaning-${langRef.current}-${id}`,
        kind: "name-meaning",
        nameId: id,
        title: `${item.id}. ${item.sanskrit}`,
        subtitle: useRealOrus
          ? isHi
            ? "हिंदी ऑडियो · नाम व अर्थ"
            : "Hindi Audio · Name + Meaning"
          : isHi
          ? "Hindi Meaning"
          : "English Meaning",
        src: useRealOrus ? item.audio.hi : isHi ? item.audio.hi : item.audio.en,
        fallbackText: isHi ? item.hindiMeaning : item.englishMeaning,
        fallbackLang: isHi ? "hi-IN" : "en-IN",
        durationHintSec: 12,
      });
    },
    [markVisited, startTrack]
  );

  const playFromHere = useCallback(
    (startId: number) => {
      const item = getNameById(startId);
      if (!item) return;
      markVisited(startId);
      const isHi = langRef.current === "hi";
      const useRealOrus = isCdnConfigured() || hasBundledAudioHi(startId);
      startTrack({
        id: `stream-${langRef.current}-${startId}`,
        kind: "name-meaning",
        nameId: startId,
        title: `${item.id}. ${item.sanskrit}`,
        subtitle: isHi ? "निरंतर पाठ · हिंदी ऑडियो" : "Continuous · Hindi Audio",
        src: useRealOrus ? item.audio.hi : isHi ? item.audio.hi : item.audio.en,
        fallbackText: `${item.sanskrit}. ${isHi ? item.hindiMeaning : item.englishMeaning}`,
        fallbackLang: isHi ? "hi-IN" : "en-IN",
        continuous: true,
        durationHintSec: 11,
      });
    },
    [markVisited, startTrack]
  );

  const playPlaylist = useCallback(
    (nameIds: number[]) => {
      if (!nameIds.length) return;
      const [first, ...rest] = nameIds;
      setQueue(rest);
      playFromHere(first);
      showNotice(`Playing ${nameIds.length} chapters`);
    },
    [playFromHere, showNotice]
  );

  const addToQueue = useCallback(
    (id: number) => {
      setQueue((prev) => [...prev, id]);
      const nm = getNameById(id);
      showNotice(nm ? `Added #${nm.id} ${nm.sanskrit} to Up Next` : "Added to Up Next");
    },
    [showNotice]
  );

  const removeFromQueue = useCallback((idx: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
    showNotice("Up Next queue cleared");
  }, [showNotice]);

  const playDhyanaAudio = useCallback(
    (kind: string) => {
      const isHi = langRef.current === "hi";
      if (kind === "keshadi") {
        startTrack({
          id: `dhyana-keshadi-${langRef.current}`,
          kind: "dhyana",
          title: isHi ? DHYANA_DATA.keshadiPada.titleHi : DHYANA_DATA.keshadiPada.titleEn,
          subtitle: isHi ? "प्रातः ध्यान पाठ · हिंदी" : "Morning Dhyana Audio",
          src: DHYANA_DATA.keshadiPada.audioHi,
          fallbackText: isHi
            ? DHYANA_DATA.keshadiPada.openingVerse.meaningHi
            : DHYANA_DATA.keshadiPada.openingVerse.meaningEn,
          fallbackLang: isHi ? "hi-IN" : "en-IN",
          durationHintSec: 18,
        });
      } else if (kind === "lahari") {
        startTrack({
          id: `dhyana-lahari-${langRef.current}`,
          kind: "lahari",
          title: isHi ? DHYANA_DATA.lalitanandaLahari.titleHi : DHYANA_DATA.lalitanandaLahari.titleEn,
          subtitle: isHi ? "सम्पूर्ण हिंदी ऑडियो · 24 हृदय-संवाद" : "Complete Hindi Audio · 24 Dialogues",
          src: DHYANA_DATA.lalitanandaLahari.audioHi,
          fallbackText: isHi
            ? DHYANA_DATA.lalitanandaLahari.dialogues[0].textHi
            : DHYANA_DATA.lalitanandaLahari.dialogues[0].textEn,
          fallbackLang: isHi ? "hi-IN" : "en-IN",
          durationHintSec: 22,
        });
      } else {
        const prayer = DHYANA_DATA.prayers.find((p) => p.id === kind);
        if (!prayer) return;
        startTrack({
          id: `prayer-${kind}-${langRef.current}`,
          kind: "prayer",
          title: prayer.titleEn,
          subtitle: isHi ? "Prayer • Hindi" : "Prayer • English",
          src: isHi ? prayer.audioHi : prayer.audioEn,
          fallbackText: isHi ? prayer.hindiMeaning || prayer.sanskrit : prayer.english,
          fallbackLang: isHi ? "hi-IN" : "en-IN",
          durationHintSec: 15,
        });
      }
    },
    [startTrack]
  );

  const playNext = useCallback(() => {
    const active = trackRef.current;
    if (active?.nameId) {
      setPersisted((prev) =>
        prev.completedIds.includes(active.nameId!)
          ? prev
          : {
              ...prev,
              completedIds: [...prev.completedIds, active.nameId!].sort((a, b) => a - b),
              updatedAt: Date.now(),
            }
      );
    }

    if (queueRef.current.length > 0) {
      const [nextQueuedId, ...rest] = queueRef.current;
      setQueue(rest);
      playFromHere(nextQueuedId);
      return;
    }

    if (!active?.nameId) return;
    const idx = NAMES_DATA.findIndex((n) => n.id === active.nameId);
    const next = NAMES_DATA[idx + 1] ?? NAMES_DATA[0];
    if (next) {
      playFromHere(next.id);
    }
  }, [playFromHere]);

  const playPrev = useCallback(() => {
    const active = trackRef.current;
    if (!active?.nameId) return;
    const idx = NAMES_DATA.findIndex((n) => n.id === active.nameId);
    const prev = NAMES_DATA[idx - 1] ?? NAMES_DATA[NAMES_DATA.length - 1];
    if (prev) playFromHere(prev.id);
  }, [playFromHere]);

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return;
    if (isPlaying) {
      audioRef.current?.pause();
      stopPreviewTimer();
      setIsPlaying(false);
    } else if (!isPreviewMode && audioRef.current?.src) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      startTrack(currentTrack);
    }
  }, [currentTrack, isPlaying, isPreviewMode, startTrack, stopPreviewTimer]);

  const seekTo = useCallback(
    (sec: number) => {
      const liveDur =
        !isPreviewMode && audioRef.current && Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0
          ? audioRef.current.duration
          : durationRef.current;
      const clamped = Math.max(0, Math.min(liveDur, sec));
      lastTimeUpdateRef.current = clamped;
      setCurrentTime(clamped);
      if (!isPreviewMode && audioRef.current) {
        audioRef.current.currentTime = clamped;
        try {
          if ("mediaSession" in navigator && "setPositionState" in navigator.mediaSession && liveDur > 0) {
            navigator.mediaSession.setPositionState({
              duration: liveDur,
              playbackRate: audioRef.current.playbackRate || 1,
              position: clamped,
            });
            lastMediaPosSyncRef.current = Date.now();
          }
        } catch {}
      }
    },
    [isPreviewMode]
  );

  const skipBy = useCallback(
    (deltaSec: number) => {
      const liveDur =
        !isPreviewMode && audioRef.current && Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0
          ? audioRef.current.duration
          : durationRef.current;
      setCurrentTime((prev) => {
        const next = Math.max(0, Math.min(liveDur, prev + deltaSec));
        lastTimeUpdateRef.current = next;
        if (!isPreviewMode && audioRef.current) {
          audioRef.current.currentTime = next;
        }
        return next;
      });
    },
    [isPreviewMode]
  );

  useEffect(() => {
    playNextRef.current = playNext;
    playPrevRef.current = playPrev;
    skipByRef.current = skipBy;
    seekToRef.current = seekTo;
  }, [playNext, playPrev, skipBy, seekTo]);

  const pauseMainAudio = useCallback(() => {
    audioRef.current?.pause();
    stopPreviewTimer();
    setIsPlaying(false);
  }, [stopPreviewTimer]);

  const closePlayer = useCallback(() => {
    audioRef.current?.pause();
    stopPreviewTimer();
    setIsPlaying(false);
    setCurrentTrack(null);
    setFocusOpen(false);
  }, [stopPreviewTimer, setFocusOpen]);

  const getAudioElement = useCallback(() => audioRef.current, []);

  const setLang = useCallback((lang: Language) => {
    setPersisted((prev) => ({ ...prev, lang, updatedAt: Date.now() }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === "light" ? "dark" : "light",
      updatedAt: Date.now(),
    }));
  }, []);

  const setFontScale = useCallback((v: number) => {
    setPersisted((prev) => ({ ...prev, fontScale: v, updatedAt: Date.now() }));
  }, []);

  const setDailyBatchSize = useCallback((dailyBatchSize: 10 | 25) => {
    setPersisted((prev) => ({ ...prev, dailyBatchSize, updatedAt: Date.now() }));
  }, []);

  const toggleTanpura = useCallback(() => {
    setTanpuraOn((prev) => {
      const next = !prev;
      if (next) tanpura.start(tanpuraVolume);
      else tanpura.stop();
      return next;
    });
  }, [tanpuraVolume]);

  const setTanpuraVolume = useCallback((v: number) => {
    setTanpuraVolumeState(v);
    tanpura.setVolume(v);
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPersisted((prev) => ({ ...prev, playbackRate: rate, updatedAt: Date.now() }));
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, []);

  const signInForSync = useCallback(async () => {
    try {
      setCloudSyncStatus("syncing");
      await signInWithGoogleOptional();
      showNotice("Google Sync connected");
    } catch {
      setCloudSyncStatus("error");
      showNotice("Sign-in canceled or unavailable");
    }
  }, [showNotice]);

  const signOutForSync = useCallback(async () => {
    await signOutOptional();
    setCloudUser(null);
    setCloudSyncStatus("idle");
    showNotice("Signed out — local progress remains safe on device");
  }, [showNotice]);

  const progressValue = useMemo<AudioProgressValue>(
    () => ({ currentTime, duration }),
    [currentTime, duration]
  );

  const value = useMemo<SanctuaryContextValue>(
    () => ({
      hydrated,
      activeTab,
      setActiveTab,
      lang: persisted.lang,
      setLang,
      theme: persisted.theme,
      toggleTheme,
      fontScale: persisted.fontScale,
      setFontScale,
      lastReadId: persisted.lastReadId,
      dailyBatchSize: persisted.dailyBatchSize,
      setDailyBatchSize,
      completedIds: persisted.completedIds,
      toggleCompleted,
      markVisited,
      bookmarks: persisted.bookmarks,
      toggleBookmark,
      recentlyPlayed: persisted.recentlyPlayed,
      notes: persisted.notes,
      setNote,
      streakDays: persisted.streakDays,
      customPlaylists: persisted.customPlaylists,
      createPlaylist,
      deletePlaylist,
      addNameToPlaylist,
      playPlaylist,
      selectedNameId,
      preferredMediaMode,
      openNameDetail,
      closeNameDetail,
      currentTrack,
      isPlaying,
      isPreviewMode,
      playbackRate: persisted.playbackRate,
      setPlaybackRate,
      playNameSanskrit,
      playNameMeaning,
      playFromHere,
      playDhyanaAudio,
      playCustomTrack: startTrack,
      togglePlayPause,
      playNext,
      playPrev,
      seekTo,
      skipBy,
      pauseMainAudio,
      closePlayer,
      getAudioElement,
      queue,
      addToQueue,
      removeFromQueue,
      clearQueue,
      sleepTimer,
      sleepRemainingSec,
      setSleepTimer,
      focusOpen,
      setFocusOpen,
      aboutOpen,
      setAboutOpen,
      tanpuraOn,
      toggleTanpura,
      tanpuraVolume,
      setTanpuraVolume,
      firebaseReady,
      cloudUser,
      cloudSyncStatus,
      signInForSync,
      signOutForSync,
      jumpNotice,
    }),
    [
      hydrated,
      activeTab,
      setActiveTab,
      persisted.lang,
      setLang,
      persisted.theme,
      toggleTheme,
      persisted.fontScale,
      setFontScale,
      persisted.lastReadId,
      persisted.dailyBatchSize,
      setDailyBatchSize,
      persisted.completedIds,
      toggleCompleted,
      markVisited,
      persisted.bookmarks,
      toggleBookmark,
      persisted.recentlyPlayed,
      persisted.notes,
      setNote,
      persisted.streakDays,
      persisted.customPlaylists,
      createPlaylist,
      deletePlaylist,
      addNameToPlaylist,
      playPlaylist,
      selectedNameId,
      preferredMediaMode,
      openNameDetail,
      closeNameDetail,
      currentTrack,
      isPlaying,
      isPreviewMode,
      persisted.playbackRate,
      setPlaybackRate,
      playNameSanskrit,
      playNameMeaning,
      playFromHere,
      playDhyanaAudio,
      startTrack,
      togglePlayPause,
      playNext,
      playPrev,
      seekTo,
      skipBy,
      pauseMainAudio,
      closePlayer,
      getAudioElement,
      queue,
      addToQueue,
      removeFromQueue,
      clearQueue,
      sleepTimer,
      sleepRemainingSec,
      setSleepTimer,
      focusOpen,
      setFocusOpen,
      aboutOpen,
      tanpuraOn,
      toggleTanpura,
      tanpuraVolume,
      setTanpuraVolume,
      firebaseReady,
      cloudUser,
      cloudSyncStatus,
      signInForSync,
      signOutForSync,
      jumpNotice,
    ]
  );

  return (
    <SanctuaryContext.Provider value={value}>
      <AudioProgressContext.Provider value={progressValue}>
        {children}
      </AudioProgressContext.Provider>
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        preload="auto"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            durationRef.current = d;
            setDuration(d);
            try {
              if ("mediaSession" in navigator && "setPositionState" in navigator.mediaSession) {
                navigator.mediaSession.setPositionState({
                  duration: d,
                  playbackRate: e.currentTarget.playbackRate || 1,
                  position: 0,
                });
                lastMediaPosSyncRef.current = Date.now();
              }
            } catch {}
          }
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          if (Math.abs(t - lastTimeUpdateRef.current) >= 0.2 || t === 0) {
            lastTimeUpdateRef.current = t;
            setCurrentTime(t);
          }
          const now = Date.now();
          if (now - lastMediaPosSyncRef.current >= 1500) {
            lastMediaPosSyncRef.current = now;
            try {
              const d = e.currentTarget.duration;
              if (
                "mediaSession" in navigator &&
                "setPositionState" in navigator.mediaSession &&
                Number.isFinite(d) &&
                d > 0
              ) {
                navigator.mediaSession.setPositionState({
                  duration: d,
                  playbackRate: e.currentTarget.playbackRate || 1,
                  position: Math.min(t, d),
                });
              }
            } catch {}
          }
        }}
        onEnded={() => {
          if (sleepTimerRef.current === "chapter") {
            setSleepTimerState("off");
            setIsPlaying(false);
            showNotice("Paused at end of chapter");
            return;
          }
          if (trackRef.current?.continuous || queueRef.current.length > 0) {
            playNextRef.current();
          } else {
            setIsPlaying(false);
          }
        }}
      />
      <audio
        ref={preloadAudioRef}
        preload="auto"
        aria-hidden="true"
        style={{ display: "none" }}
      />
    </SanctuaryContext.Provider>
  );
}

export function useSanctuary() {
  const ctx = useContext(SanctuaryContext);
  if (!ctx) throw new Error("useSanctuary must be used inside SanctuaryProvider");
  return ctx;
}

export function useAudioProgress() {
  return useContext(AudioProgressContext);
}
