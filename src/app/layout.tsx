import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-devanagari",
  display: "swap",
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif-devanagari",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL = "https://srilalita.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "श्रीललिता दर्शन | Sri Lalita Darshan — 1000 Names Audio, Dhyana & Stotras",
    template: "%s | Sri Lalita Darshan",
  },
  description:
    "श्रीललिता दर्शन (Sri Lalita Darshan) — 100% निःशुल्क व विज्ञापन-मुक्त भक्ति ऐप: श्रीललिता सहस्रनाम के सभी 1,000 शुद्ध संस्कृत नाम, सौभाग्यभास्कर से प्रेरित सरल हिंदी व अंग्रेज़ी अर्थ, 1,000 हिंदी ऑडियो, 680 ध्यान वीडियो, केशादि-पाद ध्यान, 24 श्रीललितानन्दलहरी संवाद और 15 पावन स्तोत्र ऑडियो।",
  keywords: [
    "Sri Lalita Darshan",
    "श्रीललिता दर्शन",
    "Sri Lalita Sahasranama",
    "श्रीललिता सहस्रनाम",
    "Lalita Sahasranama 1000 names Hindi meaning",
    "ललिता सहस्रनाम 1000 नाम हिंदी अर्थ सहित",
    "Lalita Sahasranama audio Hindi",
    "Saubhagya Bhaskara Hindi",
    "आचार्य भास्करराय सौभाग्यभास्कर",
    "Keshadi Pada Dhyana",
    "केशादि पाद ध्यान",
    "Sri Lalitananda Lahari",
    "श्रीललितानन्दलहरी",
    "Lalita Pancharatnam Hindi",
    "Soundarya Lahari Hindi meaning",
    "Tripurasundari Manasa Puja",
    "Maa Lalita devotional app",
    "Hardik Patel Sri Lalita Darshan",
  ],
  applicationName: "Sri Lalita Darshan",
  authors: [{ name: "Hardik Patel — Sri Lalita Darshan Open Seva" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Sri Lalita Darshan (श्रीललिता दर्शन)",
    title: "श्रीललिता दर्शन | Sri Lalita Darshan — 1000 Names Audio, Dhyana & Stotras",
    description:
      "Serene, ad-free, zero-login devotional sanctuary for all 1,000 names of Sri Lalita Sahasranama with Hindi audio, Dhyana videos, Keshadi-Pada Dhyana, and sacred stotras.",
    locale: "hi_IN",
    alternateLocale: ["en_IN"],
    images: [
      {
        url: "/images/hero-sanctuary.jpg",
        width: 1344,
        height: 768,
        alt: "Sri Lalita Darshan — Crimson lotus beside golden Sri Yantra",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "श्रीललिता दर्शन | Sri Lalita Darshan",
    description:
      "Free, ad-free devotional sanctuary for Sri Lalita Sahasranama (1,000 verified meanings + Hindi audio), Keshadi-Pada Dhyana & sacred stotras.",
    images: ["/images/hero-sanctuary.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "C_xKZx1au_WWoD_B36Nu7OYp69npcjdbl5dmTPyIycU",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Lalita Darshan",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#121010" },
  ],
  width: "device-width",
  initialScale: 1,
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Sri Lalita Darshan",
      alternateName: ["श्रीललिता दर्शन", "Sri Lalita Sahasranama 1000 Names Audio"],
      url: SITE_URL,
      inLanguage: ["hi", "sa", "en"],
      description:
        "100% free, ad-free devotional sanctuary for Sri Lalita Sahasranama (1,000 verified Sanskrit names, simple Hindi & English meanings, 1,000 Hindi audio tracks, 680 Dhyana videos), Keshadi-Pada Dhyana, Sri Lalitananda Lahari, and sacred stotras.",
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: "Sri Lalita Darshan (श्रीललिता दर्शन)",
      url: SITE_URL,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      inLanguage: ["hi", "sa", "en"],
      author: {
        "@type": "Person",
        name: "Hardik Patel",
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
      description:
        "Free, ad-free Progressive Web App for Sri Lalita Sahasranama (1,000 verified names & meanings with Hindi audio and Dhyana videos), Keshadi-Pada Dhyana, 24 Sri Lalitananda Lahari dialogues, and 15 sacred stotra audio tracks.",
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What is available on Sri Lalita Darshan (श्रीललिता दर्शन)?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sri Lalita Darshan provides all 1,000 Sanskrit names and 183 shlokas of Sri Lalita Sahasranama with verified simple Hindi and English meanings, 1,000 Hindi audio explanations, 680 Dhyana videos, Keshadi-Pada Dhyana with audio, all 24 Sri Lalitananda Lahari dialogues, and 15 sacred stotra audio tracks—completely free and ad-free.",
          },
        },
        {
          "@type": "Question",
          name: "क्या श्रीललिता दर्शन उपयोग करने के लिए लॉगिन या कोई शुल्क आवश्यक है?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "नहीं। श्रीललिता दर्शन 100% निःशुल्क, विज्ञापन-मुक्त और बिना किसी अनिवार्य लॉगिन के उपलब्ध है। यदि कोई साधक अपना प्रोग्रेस और बुकमार्क दूसरे डिवाइस पर सिंक करना चाहे, तो वह वैकल्पिक Google Sync चुन सकता है।",
          },
        },
        {
          "@type": "Question",
          name: "श्रीललिता सहस्रनाम के हिंदी अर्थ किस ग्रन्थ पर आधारित हैं?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "सभी 1,000 नामों के अर्थ आचार्य भास्करराय (1728 ई.) के प्रामाणिक भाष्य ‘सौभाग्यभास्कर’ से प्रेरित हैं, जिन्हें मूल भाव बनाए रखते हुए सरल और दैनिक बोलचाल की हिंदी में लिखा गया है।",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${notoSansDevanagari.variable} ${notoSerifDevanagari.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="preload" as="image" href="/images/maa-lalita-darshan.webp" type="image/webp" fetchPriority="high" />
        <link rel="preconnect" href="https://pub-403d8df3311e466fa018c4d9af7c7203.r2.dev" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pub-403d8df3311e466fa018c4d9af7c7203.r2.dev" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi:ital@0;1&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=JSON.parse(localStorage.getItem('sri_lalita_darshan_v1')||'{}');if(s.theme==='dark')document.documentElement.setAttribute('data-theme','dark');}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
