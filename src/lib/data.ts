import namesRaw from "../../data/names_1000.json";
import shlokasRaw from "../../data/shlokas_182.json";
import dhyanaRaw from "../../data/dhyana.json";
import type { DhyanaData, LalitaName, Shloka } from "./types";

export const NAMES_DATA = namesRaw.names as LalitaName[];
export const NAMES_META = namesRaw.meta;
export const SHLOKAS_DATA = shlokasRaw.shlokas as Shloka[];
export const SHLOKAS_META = shlokasRaw.meta;
export const DHYANA_DATA = dhyanaRaw as DhyanaData;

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
    nameIds: NAMES_DATA.filter((n) => n.id >= 13 && n.id <= 48).map((n) => n.id),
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
