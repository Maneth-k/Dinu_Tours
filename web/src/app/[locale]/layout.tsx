import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { archivoBlack, inter, manrope, notoSansSinhala, plusJakarta } from "../fonts";
import { LOCALE_METADATA, routing, SITE_URL, type AppLocale } from "@/i18n/routing";
import { AppStateProvider } from "@/context/AppStateContext";
import { Navbar } from "@/components/layout/Navbar";
import { LanguageSuggestionBanner } from "@/components/layout/LanguageSuggestionBanner";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFabAndModal } from "@/components/layout/WhatsAppFabAndModal";
import { SplashScreen } from "@/components/layout/SplashScreen";
import { Analytics } from "@vercel/analytics/next";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: resolvedLocale, namespace: "metadata" });
  const canonicalPath = resolvedLocale === "en" ? "" : `/${resolvedLocale}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${SITE_URL}${canonicalPath || "/"}`,
      languages: {
        en: `${SITE_URL}/`,
        de: `${SITE_URL}/de`,
        ru: `${SITE_URL}/ru`,
        si: `${SITE_URL}/si`,
        "x-default": `${SITE_URL}/`,
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `${SITE_URL}${canonicalPath || "/"}`,
      siteName: "TrueWay Lanka",
      locale: LOCALE_METADATA[resolvedLocale].ogLocale,
      alternateLocale: routing.locales
        .filter((l) => l !== resolvedLocale)
        .map((l) => LOCALE_METADATA[l].ogLocale),
      type: "website",
    },
  };
}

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
  const messages = await getMessages({ locale });
  const tMeta = await getTranslations({ locale, namespace: "metadata" });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "TrueWay Lanka",
    url: locale === "en" ? SITE_URL : `${SITE_URL}/${locale}`,
    description: tMeta("description"),
    telephone: "+94-77-123-4567",
    email: "hello@truewaylanka.lk",
    address: {
      "@type": "PostalAddress",
      streetAddress: "42 Galle Road, Colombo 03",
      addressLocality: "Colombo",
      addressCountry: "LK",
    },
    areaServed: "Sri Lanka",
    availableLanguage: ["English", "German", "Russian", "Sinhala"],
    priceRange: "$$",
  };

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${manrope.variable} ${inter.variable} ${notoSansSinhala.variable} ${archivoBlack.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-wf-bg text-wf-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppStateProvider initialLocale={locale}>
            <SplashScreen />
            <Navbar />
            <LanguageSuggestionBanner />
            <div className="flex-1 flex flex-col">{children}</div>
            <Footer />
            <WhatsAppFabAndModal />
          </AppStateProvider>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
