export type AvaranaTarget =
  | "home-top"
  | "daily-sadhana"
  | "dhyana-hub"
  | "names"
  | "dhyana-audio"
  | "progress"
  | "dhyana-keshadi"
  | "dhyana-lahari"
  | "focus-sanctuary";

export interface NavavaranaStep {
  id: number;
  chakraHi: string;
  chakraRoman: string;
  geometryHi: string;
  geometryEn: string;
  deviHi: string;
  deviRoman: string;
  meaningHi: string;
  meaningEn: string;
  ctaHi: string;
  ctaEn: string;
  target: AvaranaTarget;
  /** Completed-names milestone threshold on Progress tab to illuminate this Avarana */
  milestoneNames: number;
}

export const NAVAVARANA_STEPS: NavavaranaStep[] = [
  {
    id: 1,
    chakraHi: "त्रैलोक्यमोहन चक्र",
    chakraRoman: "Trailokyamohana",
    geometryHi: "भूपुर (4 द्वार)",
    geometryEn: "Bhupura (4 cardinal gates)",
    deviHi: "त्रिपुरा",
    deviRoman: "Tripura",
    meaningHi: "बाहरी द्वार से मन को समेटकर शांत भक्ति-स्थल में प्रवेश।",
    meaningEn: "Entering the outer sanctuary gate and gathering a scattered mind.",
    ctaHi: "होम दर्शन",
    ctaEn: "Home Entry",
    target: "home-top",
    milestoneNames: 1,
  },
  {
    id: 2,
    chakraHi: "सर्वाशापरिपूरक चक्र",
    chakraRoman: "Sarvashaparipuraka",
    geometryHi: "षोडशदल (16 दल कमल)",
    geometryEn: "Shodashadala (16-petal lotus)",
    deviHi: "त्रिपुरेशी",
    deviRoman: "Tripureshi",
    meaningHi: "प्रतिदिन के नियम और संकल्प को सहज प्रेम से पूर्ण करना।",
    meaningEn: "Fulfilling daily devotional rhythm with steady, gentle resolve.",
    ctaHi: "दैनिक साधना",
    ctaEn: "Daily Sadhana",
    target: "daily-sadhana",
    milestoneNames: 50,
  },
  {
    id: 3,
    chakraHi: "सर्वसंक्षोभण चक्र",
    chakraRoman: "Sarvasankshobhana",
    geometryHi: "अष्टदल (8 दल कमल)",
    geometryEn: "Ashtadala (8-petal lotus)",
    deviHi: "त्रिपुरसुन्दरी",
    deviRoman: "Tripurasundari",
    meaningHi: "चंचल विचारों को शांत कर ध्यान और स्तोत्र की ओर मुड़ना।",
    meaningEn: "Stilling restlessness and turning inward toward meditation.",
    ctaHi: "ध्यान केंद्र",
    ctaEn: "Dhyana Hub",
    target: "dhyana-hub",
    milestoneNames: 125,
  },
  {
    id: 4,
    chakraHi: "सर्वसौभाग्यदायक चक्र",
    chakraRoman: "Sarvasaubhagyadayaka",
    geometryHi: "चतुर्दशार (14 त्रिकोण)",
    geometryEn: "Chaturdashara (14 triangles)",
    deviHi: "त्रिपुरवासिनी",
    deviRoman: "Tripuravasini",
    meaningHi: "माँ के 1,000 पावन नामों के अर्थ और उच्चारण का सौभाग्य।",
    meaningEn: "Dwelling in the sacred grace of all 1,000 divine names.",
    ctaHi: "1000 नाम",
    ctaEn: "1000 Names",
    target: "names",
    milestoneNames: 250,
  },
  {
    id: 5,
    chakraHi: "सर्वार्थसाधक चक्र",
    chakraRoman: "Sarvarthasadhaka",
    geometryHi: "बहिर्दशार (बाहरी 10 त्रिकोण)",
    geometryEn: "Bahirdashara (Outer 10 triangles)",
    deviHi: "त्रिपुराश्री",
    deviRoman: "Tripurashri",
    meaningHi: "पावन संस्कृत व हिंदी स्तोत्रों के श्रवण से भाव-साधना।",
    meaningEn: "Deepening devotion through sacred stotra recitations.",
    ctaHi: "स्तोत्र लाइब्रेरी",
    ctaEn: "Stotra Library",
    target: "dhyana-audio",
    milestoneNames: 400,
  },
  {
    id: 6,
    chakraHi: "सर्वरक्षाकर चक्र",
    chakraRoman: "Sarvarakshakara",
    geometryHi: "अन्तर्दशार (भीतरी 10 त्रिकोण)",
    geometryEn: "Antardashara (Inner 10 triangles)",
    deviHi: "त्रिपुरमालिनी",
    deviRoman: "Tripuramalini",
    meaningHi: "अपनी प्रोग्रेस, बुकमार्क और साधना-क्रम को सँजोकर रखना।",
    meaningEn: "Guarding your rhythm, bookmarks, notes, and personal playlists.",
    ctaHi: "प्रोग्रेस व बुकमार्क",
    ctaEn: "Progress & Bookmarks",
    target: "progress",
    milestoneNames: 550,
  },
  {
    id: 7,
    chakraHi: "सर्वरोगहर चक्र",
    chakraRoman: "Sarvarogahara",
    geometryHi: "अष्टकोण (8 त्रिकोण)",
    geometryEn: "Ashtakona (8 triangles)",
    deviHi: "त्रिपुरसिद्धा",
    deviRoman: "Tripurasiddha",
    meaningHi: "माँ के केशादि-पाद सौम्य रूप के ध्यान से मन की शांति।",
    meaningEn: "Soothing the mind through crown-to-feet Keshadi-Pada meditation.",
    ctaHi: "केशादि-पाद ध्यान",
    ctaEn: "Keshadi-Pada Dhyana",
    target: "dhyana-keshadi",
    milestoneNames: 700,
  },
  {
    id: 8,
    chakraHi: "सर्वसिद्धिप्रद चक्र",
    chakraRoman: "Sarvasiddhiprada",
    geometryHi: "मध्य त्रिकोण (अधोमुखी)",
    geometryEn: "Central downward triangle",
    deviHi: "त्रिपुराम्बा",
    deviRoman: "Tripuramba",
    meaningHi: "माँ से सीधे 24 आत्मीय हृदय-संवादों में समर्पण।",
    meaningEn: "Resting in 24 intimate heart-to-heart dialogues with Mother.",
    ctaHi: "श्रीललितानन्दलहरी",
    ctaEn: "Sri Lalitananda Lahari",
    target: "dhyana-lahari",
    milestoneNames: 850,
  },
  {
    id: 9,
    chakraHi: "सर्वानन्दमय चक्र",
    chakraRoman: "Sarvanandamaya",
    geometryHi: "केन्द्र बिन्दु",
    geometryEn: "Central Bindu",
    deviHi: "महात्रिपुरसुन्दरी",
    deviRoman: "Mahatripurasundari",
    meaningHi: "संपूर्ण मौन, तानपुरा और एकमात्र माँ की उपस्थिति में विश्राम।",
    meaningEn: "Resting in stillness, Tanpura drone, and Mother’s pure presence.",
    ctaHi: "फोकस साधना",
    ctaEn: "Focus Sanctuary",
    target: "focus-sanctuary",
    milestoneNames: 1000,
  },
];

export function getIlluminatedAvaranaCount(completedCount: number): number {
  let count = 0;
  for (const step of NAVAVARANA_STEPS) {
    if (completedCount >= step.milestoneNames) {
      count = step.id;
    }
  }
  return count;
}
