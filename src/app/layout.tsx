import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import { Navbar, Footer } from "@/components/layouts";
import { AppProviders } from "@/providers";
import { BRAND_FOUNDATION, SEO_CONTENT } from "@/constants/site-content";

const inter = Inter({ subsets: ["latin"], display: "swap" });
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

export const metadata: Metadata = {
  metadataBase: new URL("https://insightmatrix.online"),
  title: SEO_CONTENT.defaultTitle,
  description: SEO_CONTENT.defaultDescription,
  keywords: BRAND_FOUNDATION.keywords,
  openGraph: {
    type: "website",
    siteName: "INSIGHTMATRIX",
    url: "https://insightmatrix.online",
    title: SEO_CONTENT.defaultTitle,
    description: SEO_CONTENT.defaultDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_CONTENT.defaultTitle,
    description: SEO_CONTENT.defaultDescription,
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "InsightMatrix Research Private Limited",
  alternateName: "INSIGHTMATRIX",
  url: "https://insightmatrix.online",
  email: "sales@insightmatrix.online",
  description: BRAND_FOUNDATION.statement,
  areaServed: [
    "India",
    "North America",
    "Europe",
    "Asia-Pacific",
    "Middle East",
    "Latin America",
    "Africa",
  ],
  sameAs: [
    "https://www.linkedin.com/company/insightmatrixresearch",
    "https://www.instagram.com/insightmatrix_research",
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      email: "sales@insightmatrix.online",
      url: "https://insightmatrix.online/request-feasibility",
    },
    {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: "info@insightmatrix.online",
      url: "https://insightmatrix.online/contact",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.className} min-h-screen flex flex-col antialiased bg-white text-gray-900`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        {gaMeasurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}');`}
            </Script>
          </>
        ) : null}
        <AppProviders>
          <Navbar />
          <main className="flex-grow flex flex-col bg-white">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
