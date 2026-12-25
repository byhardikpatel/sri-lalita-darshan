export type Language = "hi" | "en";
export type ThemeMode = "light" | "dark";
export type TabId = "home" | "names" | "dhyana" | "progress";
export type NameTheme = "param" | "form" | "peace" | "chakra";

export interface LalitaName {
  id: number;
  code: string;
  shlokaId: number;
  sanskrit: string;
  iast: string;
  plain: string;
  hindiMeaning: string;
  englishMeaning: string;
  archanaMantra?: string;
  meaningVerified?: boolean;
  hasVideo?: boolean;
  theme: NameTheme;
  audio: {
    sa: string;
    hi: string;
    en: string;
  };
}

export interface Shloka {
  id: number;
  sanskrit: string;
  iast: string;
  nameIds: number[];
  theme: string;
}

export interface DhyanaStep {
  id: number;
  labelEn: string;
  labelHi: string;
  range: string;
  startId: number;
  reflectionHi: string;
  reflectionEn: string;
}

export interface LahariDialogue {
  id: number;
  titleHi: string;
  titleEn: string;
  textHi: string;
  textEn: string;
}

export interface PrayerItem {
  id: string;
  titleHi: string;
  titleEn: string;
  sanskrit: string;
  iast?: string;
  english: string;
  audioHi: string;
  audioEn: string;
}

export interface DhyanaData {
  keshadiPada: {
    titleHi: string;
    titleEn: string;
    subtitleHi: string;
    subtitleEn: string;
    duration: string;
    image: string;
    audioHi: string;
    audioEn: string;
    openingVerse: {
      sanskrit: string;
      iast: string;
      meaningHi: string;
      meaningEn: string;
    };
    steps: DhyanaStep[];
  };
  lalitanandaLahari: {
    titleHi: string;
    titleEn: string;
    subtitleHi: string;
    subtitleEn: string;
    duration: string;
    image: string;
    audioHi: string;
    audioEn: string;
    dialogues: LahariDialogue[];
  };
  prayers: PrayerItem[];
}

export interface AudioTrack {
  id: string;
  kind: "name-sa" | "name-meaning" | "dhyana" | "lahari" | "prayer";
  nameId?: number;
  title: string;
  subtitle: string;
  src: string;
  fallbackText?: string;
  fallbackLang?: "hi-IN" | "en-IN" | "sa-IN";
  continuous?: boolean;
  durationHintSec?: number;
}

export interface PersistedState {
  lastReadId: number;
  dailyBatchSize: 10 | 25;
  completedIds: number[];
  bookmarks: number[];
  lang: Language;
  theme: ThemeMode;
  fontScale: number;
  playbackRate: number;
}
