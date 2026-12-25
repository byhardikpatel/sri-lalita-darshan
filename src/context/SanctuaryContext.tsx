"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  DHYANA_DATA,
  NAMES_DATA,
  getNameById,
} from "@/lib/data";
import {
  DEFAULT_STATE,
  loadPersistedState,
  savePersistedState,
} from "@/lib/storage";
import { hasBundledAudioHi, isCdnConfigured, resolveAudioUrl } from "@/lib/audio";
import { tanpura } from "@/lib/tanpura";
import type {
  AudioTrack,
  Language,
  PersistedState,
  TabId,
  ThemeMode,
} from "@/lib/types";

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
  selectedNameId: number | null;
  openNameDetail: (id: number) => void;
  closeNameDetail: () => void;
  // Audio player
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  isPreviewMode: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  playNameSanskrit: (id: number) => void;
  playNameMeaning: (id: number) => void;
  playFromHere: (startId: number) => void;
  playDhyanaAudio: (kind: "keshadi" | "lahari" | "chanchal-man" | "soundarya-27") => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  seekTo: (sec: number) => void;
  skipBy: (deltaSec: number) => void;
  pauseMainAudio: () => void;
  closePlayer: () => void;
  // Focus + Tanpura
  focusOpen: boolean;
  setFocusOpen: (open: boolean) => void;
  tanpuraOn: boolean;
  toggleTanpura: () => void;
  tanpuraVolume: number;
  setTanpuraVolume: (v: number) => void;
  // Optional deep link to jump directly to a name in names view
  jumpNotice: string | null;
}

const SanctuaryContext = createContext<SanctuaryContextValue | null>(null);

export function SanctuaryProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [persisted, setPersisted] = useState<PersistedState>(DEFAULT_STATE);
  const [activeTabState, setActiveTabState] = useState<TabId>("home");
  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);
  const activeTab = activeTabState;
  const [selectedNameId, setSelectedNameId] = useState<number | null>(null);

  // Audio state
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(!isCdnConfigured());
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(12);
  const [focusOpen, setFocusOpen] = useState(false);
  const [tanpuraOn, setTanpuraOn] = useState(false);
  const [tanpuraVolume, setTanpuraVolumeState] = useState(0.08);
  const [jumpNotice, setJumpNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const trackRef = useRef<AudioTrack | null>(null);
  const langRef = useRef<Language>("hi");
  const playNextRef = useRef<() => void>(() => {});
  const playPrevRef = useRef<() => void>(() => {});

  useEffect(() => {
    trackRef.current = currentTrack;
  }, [currentTrack]);

  useEffect(() => {
    langRef.current = persisted.lang;
  }, [persisted.lang]);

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

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState(persisted);
    document.documentElement.setAttribute("data-theme", persisted.theme);
    document.documentElement.style.setProperty("--font-scale", String(persisted.fontScale));
  }, [persisted, hydrated]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (previewTimerRef.current) window.clearInterval(previewTimerRef.current);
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
    window.setTimeout(() => {
      setJumpNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const updateMediaSession = useCallback((track: AudioTrack, playing: boolean) => {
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
    } catch {
      // Ignore on unsupported browsers
    }
  }, [stopPreviewTimer]);

  const startTrack = useCallback(
    (track: AudioTrack) => {
      stopPreviewTimer();
      setCurrentTrack(track);
      setCurrentTime(0);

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
            // Warm the next track in the background for smooth lock-screen transitions
            if (track.continuous && track.nameId && preloadAudioRef.current) {
              const idx = NAMES_DATA.findIndex((n) => n.id === track.nameId);
              const nextItem = NAMES_DATA[idx + 1];
              if (nextItem) {
                const nextRawSrc =
                  langRef.current === "hi" || hasBundledAudioHi(nextItem.id)
                    ? nextItem.audio.hi
                    : nextItem.audio.en;
                const nextUrl = resolveAudioUrl(nextRawSrc);
                if (nextUrl) {
                  preloadAudioRef.current.src = nextUrl;
                  preloadAudioRef.current.load();
                }
              }
            }
          })
          .catch(() => {
            // Fallback gracefully to gentle preview timer if CDN file missing
            setIsPreviewMode(true);
            const fallbackDur = track.durationHintSec ?? 12;
            setDuration(fallbackDur);
            setIsPlaying(true);
            updateMediaSession(track, true);
            previewTimerRef.current = window.setInterval(() => {
              setCurrentTime((prev) => {
                if (prev + 0.5 >= fallbackDur) {
                  stopPreviewTimer();
                  if (track.continuous && track.nameId) {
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
        // Honest preview mode until Cloudflare R2 NEXT_PUBLIC_AUDIO_BASE_URL is configured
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
              if (track.continuous && track.nameId) {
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
    [persisted.playbackRate, stopPreviewTimer, updateMediaSession]
  );

  const markVisited = useCallback((id: number) => {
    setPersisted((prev) => ({
      ...prev,
      lastReadId: id,
    }));
  }, []);

  const toggleCompleted = useCallback((id: number) => {
    setPersisted((prev) => {
      const exists = prev.completedIds.includes(id);
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((x) => x !== id)
          : [...prev.completedIds, id].sort((a, b) => a - b),
      };
    });
  }, []);

  const toggleBookmark = useCallback((id: number) => {
    setPersisted((prev) => {
      const exists = prev.bookmarks.includes(id);
      showNotice(exists ? "Removed from bookmarks" : "Saved to bookmarks");
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((x) => x !== id)
          : [...prev.bookmarks, id].sort((a, b) => a - b),
      };
    });
  }, [showNotice]);

  const openNameDetail = useCallback(
    (id: number) => {
      setSelectedNameId(id);
      markVisited(id);
    },
    [markVisited]
  );

  const closeNameDetail = useCallback(() => {
    setSelectedNameId(null);
  }, []);

  const playNameSanskrit = useCallback(
    (id: number) => {
      const item = getNameById(id);
      if (!item) return;
      markVisited(id);
      // Until dedicated Sanskrit-only clips are added, play the real Orus MP3 for Names 1-50 (it begins by chanting the exact Sanskrit name)
      const useRealOrus = !isCdnConfigured() && hasBundledAudioHi(id);
      startTrack({
        id: useRealOrus ? `hi-orus-${id}` : `sa-${id}`,
        kind: "name-sa",
        nameId: id,
        title: `${item.id}. ${item.sanskrit}`,
        subtitle: useRealOrus ? "Original Audio (Name + Meaning)" : "Sanskrit Pronunciation",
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
      const useRealOrus = hasBundledAudioHi(id) && (isHi || !isCdnConfigured());
      startTrack({
        id: `meaning-${langRef.current}-${id}`,
        kind: "name-meaning",
        nameId: id,
        title: `${item.id}. ${item.sanskrit}`,
        subtitle: useRealOrus
          ? isHi
            ? "Hindi · Name + Meaning"
            : "Original Hindi Audio"
          : isHi
          ? "Hindi Meaning"
          : "English Meaning",
        src: isHi || useRealOrus ? item.audio.hi : item.audio.en,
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
      const useRealOrus = hasBundledAudioHi(startId) && (isHi || !isCdnConfigured());
      startTrack({
        id: `stream-${langRef.current}-${startId}`,
        kind: "name-meaning",
        nameId: startId,
        title: `${item.id}. ${item.sanskrit}`,
        subtitle: useRealOrus
          ? "Continuous · Hindi"
          : isHi
          ? "Continuous · Hindi"
          : "Continuous · English",
        src: isHi || useRealOrus ? item.audio.hi : item.audio.en,
        fallbackText: `${item.sanskrit}. ${isHi ? item.hindiMeaning : item.englishMeaning}`,
        fallbackLang: isHi ? "hi-IN" : "en-IN",
        continuous: true,
        durationHintSec: 11,
      });
    },
    [markVisited, startTrack]
  );

  const playDhyanaAudio = useCallback(
    (kind: "keshadi" | "lahari" | "chanchal-man" | "soundarya-27") => {
      const isHi = langRef.current === "hi";
      if (kind === "keshadi") {
        const useRealKeshadi = isHi || !isCdnConfigured();
        startTrack({
          id: `dhyana-keshadi-${langRef.current}`,
          kind: "dhyana",
          title: DHYANA_DATA.keshadiPada.titleEn,
          subtitle: useRealKeshadi ? "Original Pratah Dhyana Audio" : "Guided Dhyana • English",
          src: useRealKeshadi ? DHYANA_DATA.keshadiPada.audioHi : DHYANA_DATA.keshadiPada.audioEn,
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
          title: DHYANA_DATA.lalitanandaLahari.titleEn,
          subtitle: isHi ? "19:48 Contemplation • Hindi" : "19:48 Contemplation • English",
          src: isHi
            ? DHYANA_DATA.lalitanandaLahari.audioHi
            : DHYANA_DATA.lalitanandaLahari.audioEn,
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
          fallbackText: isHi ? prayer.sanskrit : prayer.english,
          fallbackLang: isHi ? "hi-IN" : "en-IN",
          durationHintSec: 15,
        });
      }
    },
    [startTrack]
  );

  const playNext = useCallback(() => {
    const active = trackRef.current;
    if (!active?.nameId) return;
    const idx = NAMES_DATA.findIndex((n) => n.id === active.nameId);
    const next = NAMES_DATA[idx + 1] ?? NAMES_DATA[0];
    if (next) {
      // Mark previous complete softly during continuous flow
      setPersisted((prev) =>
        prev.completedIds.includes(active.nameId!)
          ? prev
          : {
              ...prev,
              completedIds: [...prev.completedIds, active.nameId!].sort((a, b) => a - b),
            }
      );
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

  useEffect(() => {
    playNextRef.current = playNext;
    playPrevRef.current = playPrev;
  }, [playNext, playPrev]);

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
      setCurrentTime(sec);
      if (!isPreviewMode && audioRef.current) {
        audioRef.current.currentTime = sec;
      }
    },
    [isPreviewMode]
  );

  const skipBy = useCallback(
    (deltaSec: number) => {
      setCurrentTime((prev) => {
        const next = Math.max(0, Math.min(duration, prev + deltaSec));
        if (!isPreviewMode && audioRef.current) {
          audioRef.current.currentTime = next;
        }
        return next;
      });
    },
    [duration, isPreviewMode]
  );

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
  }, [stopPreviewTimer]);

  const toggleTanpura = useCallback(() => {
    setTanpuraOn((prev) => {
      const next = !prev;
      if (next) {
        tanpura.start(tanpuraVolume);
      } else {
        tanpura.stop();
      }
      return next;
    });
  }, [tanpuraVolume]);

  const setTanpuraVolume = useCallback((v: number) => {
    setTanpuraVolumeState(v);
    tanpura.setVolume(v);
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPersisted((prev) => ({ ...prev, playbackRate: rate }));
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, []);

  const value: SanctuaryContextValue = {
    hydrated,
    activeTab,
    setActiveTab,
    lang: persisted.lang,
    setLang: (lang) => setPersisted((prev) => ({ ...prev, lang })),
    theme: persisted.theme,
    toggleTheme: () =>
      setPersisted((prev) => ({
        ...prev,
        theme: prev.theme === "light" ? "dark" : "light",
      })),
    fontScale: persisted.fontScale,
    setFontScale: (v) => setPersisted((prev) => ({ ...prev, fontScale: v })),
    lastReadId: persisted.lastReadId,
    dailyBatchSize: persisted.dailyBatchSize,
    setDailyBatchSize: (dailyBatchSize) =>
      setPersisted((prev) => ({ ...prev, dailyBatchSize })),
    completedIds: persisted.completedIds,
    toggleCompleted,
    markVisited,
    bookmarks: persisted.bookmarks,
    toggleBookmark,
    selectedNameId,
    openNameDetail,
    closeNameDetail,
    currentTrack,
    isPlaying,
    isPreviewMode,
    currentTime,
    duration,
    playbackRate: persisted.playbackRate,
    setPlaybackRate,
    playNameSanskrit,
    playNameMeaning,
    playFromHere,
    playDhyanaAudio,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
    skipBy,
    pauseMainAudio,
    closePlayer,
    focusOpen,
    setFocusOpen,
    tanpuraOn,
    toggleTanpura,
    tanpuraVolume,
    setTanpuraVolume,
    jumpNotice,
  };

  return (
    <SanctuaryContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          if (trackRef.current?.continuous) {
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
