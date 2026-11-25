import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { PwaRegistration } from "@/components/PwaRegistration";
import { SiteHeader } from "@/components/SiteHeader";
import { DEV_BLOG_AUTHOR } from "@/lib/editorial";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech"),
  other: {
    "google-adsense-account": "ca-pub-4986824072769594",
  },
  title: {
    default: "The DevBlog | Tech News & Developer Guides",
    template: "%s | The DevBlog",
  },
  description: "Independent technology news, developer guides, security coverage, and practical explainers for people building with tech.",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedevblog.tech";
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "The DevBlog",
    url: siteUrl,
    description: "Independent technology news, developer guides, security coverage, and practical explainers for people building with tech.",
    sameAs: ["https://github.com/justcode1105"],
    founder: { "@id": `${siteUrl}${DEV_BLOG_AUTHOR.slug}#person` },
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <PwaRegistration />
        <Script
          id="Cookiebot"
          src="https://consent.cookiebot.com/uc.js"
          data-cbid="e7cdf64c-6ced-4bd1-b80c-646797a46843"
          data-blockingmode="auto"
          type="text/javascript"
          strategy="beforeInteractive"
        />
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4986824072769594"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
        <Script id="google-tag-initialization" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TCP9XCLB"
          strategy="afterInteractive"
        />
        <Script id="google-news-swg-initialization" strategy="afterInteractive">
          {`(self.SWG_BASIC = self.SWG_BASIC || []).push(basicSubscriptions => {
  basicSubscriptions.init({
    type: "NewsArticle",
    isPartOfType: ["Product"],
    isPartOfProductId: "CAowydjNDA:openaccess",
    clientOptions: { theme: "light", lang: "en-GB" },
  });
});`}
        </Script>
        <Script
          id="google-news-swg-basic"
          src="https://news.google.com/swg/js/v1/swg-basic.js"
          type="application/javascript"
          strategy="afterInteractive"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 w-full border-b border-[#0f172a]/10 bg-[#f8fafc]/90">
              <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-6 md:px-10">
                <span className="text-xl font-bold tracking-[-0.04em]">
                  The DevBlog<span className="text-[#1d4ed8]">.</span>
                </span>
              </div>
            </header>
          }
        >
          <SiteHeader />
        </Suspense>
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
