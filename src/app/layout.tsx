import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://digest.thedevblog.tech"),
  title: {
    default: "The DevBlog",
    template: "%s | The DevBlog",
  },
  description: "Practical ideas and stories about creativity, craft, technology, and the beautifully ordinary.",
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digest.thedevblog.tech";
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "The DevBlog",
    url: siteUrl,
    description: "An independent journal about creativity, craft, technology, and the beautifully ordinary.",
    sameAs: ["https://github.com/justcode1105"],
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 w-full border-b border-[#17211b]/10 bg-[#f7f5ef]/90">
              <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-6 md:px-10">
                <span className="text-xl font-bold tracking-[-0.04em]">
                  The DevBlog<span className="text-[#73a22b]">.</span>
                </span>
              </div>
            </header>
          }
        >
          <SiteHeader />
        </Suspense>
        {children}
        <Footer />
      </body>
    </html>
  );
}
