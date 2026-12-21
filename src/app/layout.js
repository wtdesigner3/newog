import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import NavigationProgress from "src/components/core/NavigationProgress";
import ClientTracker from "src/components/core/ClientTracker";
import { connectDB } from "./lib/config";
import GlobalSetting from "./models/GlobalSetting";

const spaceGrotesk = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-heading",
  display: "swap",
  style: "normal",
  weight: "300 700",
});

const plusJakartaSans = localFont({
  src: "../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  style: "normal",
  weight: "200 800",
});

const montserrat = localFont({
  src: "../../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2",
  variable: "--font-montserrat",
  display: "swap",
  style: "normal",
  weight: "100 900",
});

const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  display: "swap",
  style: "normal",
  weight: "100 900",
});

export async function generateMetadata() {
  let faviconUrl = "/favicon.ico";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ogheavyduty.in";

  try {
    await connectDB();
    const settings = await GlobalSetting.findOne().lean();
    if (settings?.favicon) faviconUrl = settings.favicon;
  } catch (e) {
    // MongoDB might not be seeded or reachable during initial build
  }

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "OG Heavy Duty | Heavy-Duty Air Conditioners & Commercial Cooling Solutions",
      template: "%s | OG Heavy Duty",
    },
    description:
      "OG Heavy Duty is India's premier manufacturer of high-ambient heavy-duty air conditioners, including Window ACs, Split ACs, Cassette ACs, Tower ACs, and Commercial Air Conditioning systems engineered for severe high-ambient climates.",
    alternates: {
      canonical: siteUrl,
    },
    icons: {
      icon: [
        { url: faviconUrl, sizes: "any" },
        { url: "/favicon.png", type: "image/png", sizes: "512x512" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: [faviconUrl],
    },
    openGraph: {
      title: "OG Heavy Duty | Heavy-Duty Air Conditioners & Commercial Cooling Solutions",
      description:
        "India's trusted heavy-duty cooling manufacturer. High-ambient thermal tolerance, 100% copper coils, Window, Split, Cassette, and Tower ACs for residential and commercial spaces.",
      url: siteUrl,
      siteName: "OG Heavy Duty",
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "OG Heavy Duty | Heavy-Duty Air Conditioners & Commercial Cooling Solutions",
      description:
        "India's trusted heavy-duty cooling manufacturer. High-ambient thermal tolerance, 100% copper coils, Window, Split, Cassette, and Tower ACs.",
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function RootLayout({ children }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ogheavyduty.in";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "OG Heavy Duty",
    url: siteUrl,
    logo: `${siteUrl}/images/og-logo.png`,
    description:
      "Manufacturer and supplier of heavy-duty air conditioners, commercial air conditioning systems, high-ambient window ACs, and inverter split units.",
    telephone: "011-35727834",
    email: "infoogheavydutyac@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "D-14, Rajan Babu Road, Adarsh Nagar",
      addressLocality: "New Delhi",
      postalCode: "110033",
      addressCountry: "IN",
    },
  };

  return (
    <html
      lang="en"
      className={`antialiased ${spaceGrotesk.variable} ${plusJakartaSans.variable} ${montserrat.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans font-normal text-slate-800 antialiased selection:bg-blue-600 selection:text-white w-full max-w-full">
        <Script
          id="schema-org-global"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <NavigationProgress />
        <ClientTracker />
        {children}
      </body>
    </html>
  );
}
