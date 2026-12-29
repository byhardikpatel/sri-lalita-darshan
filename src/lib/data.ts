import { useEffect, useState } from "react";
import { SEED_NAMES, SEED_NAMES_META, TOTAL_VIDEO_COUNT_HINT } from "./dataSeed";
import type { DhyanaData, LalitaName, Shloka } from "./types";

export { TOTAL_VIDEO_COUNT_HINT };

export const NAMES_DATA: LalitaName[] = [...SEED_NAMES];
export const NAMES_META = { ...SEED_NAMES_META };
export const SHLOKAS_DATA: Shloka[] = [];
export const SHLOKAS_META = { total: 183 };

export const DHYANA_DATA: DhyanaData = {
  keshadiPada: {
    titleHi: "प्रातः केशादि-पाद ध्यान",
    titleEn: "Pratah Keshadi-Pada Dhyana",
    subtitleHi: "",
    subtitleEn: "",
    duration: "21:56",
    image: "/images/keshadi-dhyana.jpg",
    audioHi: "/audio/dhyana/keshadi_hi.mp3",
    audioEn: "/audio/dhyana/keshadi_hi.mp3",
    pdfUrl: "/pdfs/Sri_Lalita_Keshadi_Pada_Dhyana_Final_Print_Ready.pdf",
    openingVerse: { sanskrit: "", iast: "", meaningHi: "", meaningEn: "" },
    steps: [],
  },
  lalitanandaLahari: {
    titleHi: "श्रीललितानन्दलहरी",
    titleEn: "Sri Lalitananda Lahari",
    subtitleHi: "",
    subtitleEn: "",
    duration: "19:48",
    image: "/images/lahari-dark.jpg",
    audioHi: "/audio/dhyana/lalitananda_lahari_hi.mp3",
    audioEn: "/audio/dhyana/lalitananda_lahari_hi.mp3",
    pdfUrl: "/pdfs/Sri_Lalitananda_Lahari_Print_Ready.pdf",
    dialogues: [],
  },
  prayers: [],
  audioLibrary: [],
};

let namesLoaded = false;
let dhyanaLoaded = false;
let namesPromise: Promise<void> | null = null;
let dhyanaPromise: Promise<void> | null = null;
let dataVersion = 0;
const listeners = new Set<() => void>();

function notifyDataListeners() {
  dataVersion += 1;
  listeners.forEach((fn) => fn());
}

export function isFullNamesLoaded(): boolean {
  return namesLoaded;
}

export function isDhyanaLoaded(): boolean {
  return dhyanaLoaded;
}

export function ensureNamesLoaded(): Promise<void> {
  if (namesLoaded || typeof window === "undefined") return Promise.resolve();
  if (namesPromise) return namesPromise;

  namesPromise = Promise.all([
    fetch("/data/names_1000.json").then((r) => (r.ok ? r.json() : null)),
    fetch("/data/shlokas_182.json").then((r) => (r.ok ? r.json() : null)),
  ])
    .then(([namesJson, shlokasJson]) => {
      if (namesJson?.names && Array.isArray(namesJson.names)) {
        NAMES_DATA.length = 0;
        NAMES_DATA.push(...(namesJson.names as LalitaName[]));
        if (namesJson.meta) Object.assign(NAMES_META, namesJson.meta);
      }
      if (shlokasJson?.shlokas && Array.isArray(shlokasJson.shlokas)) {
        SHLOKAS_DATA.length = 0;
        SHLOKAS_DATA.push(...(shlokasJson.shlokas as Shloka[]));
        if (shlokasJson.meta) Object.assign(SHLOKAS_META, shlokasJson.meta);
      }
      namesLoaded = true;
      notifyDataListeners();
    })
    .catch(() => {
      namesPromise = null;
    });

  return namesPromise;
}

export function ensureDhyanaLoaded(): Promise<void> {
  if (dhyanaLoaded || typeof window === "undefined") return Promise.resolve();
  if (dhyanaPromise) return dhyanaPromise;

  dhyanaPromise = fetch("/data/dhyana.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((dJson) => {
      if (dJson) {
        Object.assign(DHYANA_DATA, dJson as DhyanaData);
        dhyanaLoaded = true;
        notifyDataListeners();
      }
    })
    .catch(() => {
      dhyanaPromise = null;
    });

  return dhyanaPromise;
}

export function useDataReady(need: "names" | "dhyana" | "both" = "names", passive = false): number {
  const [ver, setVer] = useState(dataVersion);

  useEffect(() => {
    const onChange = () => setVer(dataVersion);
    listeners.add(onChange);
    if (!passive) {
      if (need === "names" || need === "both") {
        if (!namesLoaded) ensureNamesLoaded();
      }
      if (need === "dhyana" || need === "both") {
        if (!dhyanaLoaded) ensureDhyanaLoaded();
      }
    }
    if (ver !== dataVersion) setVer(dataVersion);
    return () => {
      listeners.delete(onChange);
    };
  }, [need, passive, ver]);

  return ver;
}

export function getNameById(id: number): LalitaName | undefined {
  return NAMES_DATA.find((n) => n.id === id);
}

export function getShlokaById(id: number): Shloka | undefined {
  return SHLOKAS_DATA.find((s) => s.id === id);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0900-\u097f]+/g, "");
}

export function searchNames(query: string): LalitaName[] {
  const trimmed = query.trim();
  if (!trimmed) return NAMES_DATA;

  // Exact number search (e.g. typing "1" returns ONLY Name #1)
  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    return NAMES_DATA.filter((n) => n.id === num);
  }

  const qNorm = normalizeText(trimmed);
  const qLower = trimmed.toLowerCase();

  return NAMES_DATA.filter((n) => {
    if (n.sanskrit.includes(trimmed)) return true;
    if (n.hindiMeaning.includes(trimmed)) return true;
    if (n.englishMeaning.toLowerCase().includes(qLower)) return true;
    if (normalizeText(n.plain).includes(qNorm)) return true;
    if (normalizeText(n.iast).includes(qNorm)) return true;
    return false;
  });
}

export const GUIDED_PATHWAYS = [
  {
    id: "form-meditation",
    titleEn: "Keshadi-Pada Form",
    titleHi: "रूप-ध्यान (केशादि-पाद)",
    descEn: "Crown-to-feet meditation through Maa Lalita’s gentle radiance.",
    descHi: "मुकुट से चरण-कमलों तक माँ ललिता के सौम्य स्वरूप का ध्यान।",
    rangeLabel: "Names 13–48",
    nameIds: Array.from({ length: 36 }, (_, i) => 13 + i),
  },
  {
    id: "inner-stillness",
    titleEn: "Inner Stillness & Grace",
    titleHi: "मन की शांति और करुणा",
    descEn: "Contemplate Kamakshi, Sudhasagara, and her calming presence.",
    descHi: "कामाक्षी, सुधासागर और शांत करुणामय नामों का मनन।",
    rangeLabel: "6 Names",
    nameIds: [44, 47, 53, 61, 62, 63],
  },
  {
    id: "srichakra-sovereignty",
    titleEn: "Sri Chakra & Sacred Abode",
    titleHi: "श्रीचक्र और चिन्तामणि गृह",
    descEn: "Journey inward to Mount Sumeru and the ocean of nectar.",
    descHi: "सुमेरु शिखर, श्रीनगर और चिन्तामणि गृह का अंतर्ध्यान।",
    rangeLabel: "Names 55–61",
    nameIds: [55, 56, 57, 58, 59, 60, 61],
  },
];
