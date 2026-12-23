import { organizationId, pageLinks, siteUrl } from '@/lib/seo';
import type { Metadata } from "next";
import { Inter_Tight, Newsreader } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import WhatsAppButton from "@/components/WhatsAppButton";
import SmoothScroll from "@/components/SmoothScroll";
import TextArrive from '@/components/TextArrive';
import MotionFeatures from '@/components/MotionFeatures';
import PageCurtain from "@/components/PageCurtain";
import { routing } from "@/i18n/routing";
import "lenis/dist/lenis.css";
import "../globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-sans",
  display: "swap",
});

// Headings: Newsreader, a light variable serif. Its weight can animate, so
// letters grow from thin to regular as headings appear (GrowText).
const serif = Newsreader({
  preload: false,
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: false,
});


const siteName = "Island Tower Electromechanical Works LLC";
const FOUNDED_YEAR = 2003;
const siteDescription = "Island Tower builds district cooling networks, installs MEP systems and carries out chilled water flushing and road utility works in Dubai and across the UAE.";
const siteDescriptionAr = "تنفذ جزيرة البرج شبكات تبريد المناطق وأعمال غسل أنابيب المياه المبردة والأنظمة الكهروميكانيكية ومرافق الطرق في دبي وسائر الإمارات.";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const description = isAr ? siteDescriptionAr : siteDescription;
  const title = isAr
    ? "جزيرة البرج | التبريد المركزي والكهروميكانيك والبنية التحتية في دبي"
    : "Island Tower | District Cooling, MEP & Infrastructure, Dubai";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${isAr ? "جزيرة البرج" : "Island Tower"}`,
    },
    description,
    keywords: isAr
      ? ["مقاول تبريد المناطق في دبي", "شبكات المياه المبردة", "مقاول أعمال كهروميكانيكية في الإمارات", "البنية التحتية للطرق"]
      : ["district cooling contractor Dubai", "chilled water networks UAE", "MEP contractor Dubai", "road utility works UAE"],
    icons: {
      // the tab icon small (2.5 KB); the full-size mark for home screens
      icon: [{ url: "/images/favicon-64.png", sizes: "64x64", type: "image/png" }],
      apple: "/images/favicon.png",
    },
    alternates: pageLinks("/", locale),
    openGraph: {
      type: "website",
      locale: isAr ? "ar_AE" : "en_AE",
      url: pageLinks("/", locale).canonical,
      siteName,
      title,
      description,
      images: [
        {
          url: "https://www.islandtoweruae.ae/images/project-illustrations/large-diameter-pipe-install.webp",
          alt: "Island Tower Electro Mechanical Works",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
    verification: {
      google: "v0oE5QPx6QRUXWnzxFNK3-RchOl5LFJUoUe8vR03qBk",
    },
  };
}

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  "@id": organizationId,
  foundingDate: String(FOUNDED_YEAR),
  name: siteName,
  alternateName: "Island Tower",
  url: siteUrl,
  logo: `${siteUrl}/images/logo/island-tower-logo-full.png`,
  image: `${siteUrl}/images/project-illustrations/large-diameter-pipe-install.webp`,
  description: siteDescription,
  telephone: "+971-4-257-3677",
  email: "info@islandtoweruae.ae",
  address: [
    {
      "@type": "PostalAddress",
      streetAddress: "Flat 217, Damascus Street",
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
    {
      "@type": "PostalAddress",
      addressLocality: "Riyadh",
      addressCountry: "SA",
    },
  ],
  areaServed: ["United Arab Emirates", "Saudi Arabia"],
  sameAs: [
    "https://www.linkedin.com/company/island-tower-electromech/posts/",
  ],
  makesOffer: ["District cooling networks", "Chilled water flushing", "MEP services", "Road utility works"].map(name => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name, url: siteUrl + "/services" },
  })),
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${interTight.variable} ${serif.variable}`}
    >
      <head>
        {/* Switch the serif on once the page has loaded (see globals.css) */}
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: "(function(){function on(){document.documentElement.setAttribute('data-serif','')}if(document.readyState==='complete')on();else addEventListener('load',on)})()" }}
        />
        {/* Without JavaScript, scroll reveals never run: show their text */}
        <noscript>
          <style>{'[style*=opacity\\:0]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="bg-background text-foreground font-sans">
        <NextIntlClientProvider>
          <MotionFeatures>
          {children}
          <WhatsAppButton />
          <SmoothScroll />
          <PageCurtain />
          <TextArrive />
          </MotionFeatures>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
