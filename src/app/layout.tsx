import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://sri-lalita-darshan.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "श्रीललिता दर्शन | Sri Lalita Darshan — 1000 Names Audio, Dhyana & Stotras",
    template: "%s | Sri Lalita Darshan",
  },
  description:
    "100% free, ad-free devotional web app for Sri Lalita Sahasranama (all 1,000 Sanskrit names with verified Hindi & English meanings, 1,000 original audio tracks & Dhyana videos), Keshadi-Pada Dhyana, 24 Sri Lalitananda Lahari dialogues, and sacred Adi Shankaracharya stotras.",
  keywords: [
    "Sri Lalita Darshan",
    "श्रीललिता दर्शन",
    "Sri Lalita Sahasranama",
    "श्रीललिता सहस्रनाम",
    "Lalita Sahasranama 1000 names Hindi meaning",
    "Saubhagya Bhaskara Hindi",
    "Keshadi Pada Dhyana",
    "Sri Lalitananda Lahari",
    "Tripurasundari Manasa Puja",
    "Shivananda Lahari Hindi audio",
    "Maa Lalita devotional app",
  ],
  applicationName: "Sri Lalita Darshan",
  authors: [{ name: "Sri Lalita Darshan Open Seva" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Sri Lalita Darshan (श्रीललिता दर्शन)",
    title: "श्रीललिता दर्शन | Sri Lalita Darshan — 1000 Names Audio, Dhyana & Stotras",
    description:
      "Serene, ad-free, zero-login devotional sanctuary for all 1,000 names of Sri Lalita Sahasranama with original Hindi audio, Dhyana videos, Keshadi-Pada Dhyana, and sacred stotras.",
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
      "Free, ad-free devotional sanctuary for Sri Lalita Sahasranama (1,000 verified meanings + original audio), Keshadi-Pada Dhyana & sacred stotras.",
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
  "@type": "WebApplication",
  name: "Sri Lalita Darshan (श्रीललिता दर्शन)",
  url: SITE_URL,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  inLanguage: ["hi", "sa", "en"],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
  description:
    "Free, ad-free Progressive Web App for Sri Lalita Sahasranama (1,000 verified names & meanings with original audio), Keshadi-Pada Dhyana, Sri Lalitananda Lahari, and sacred stotras.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Tiro+Devanagari+Hindi:ital@0;1&display=swap"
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
