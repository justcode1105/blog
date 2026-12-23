"use client";

import Script from "next/script";
import { useUser } from "@clerk/nextjs";
import { hasPremiumAccess } from "@/lib/premium";

export function MonetizationScripts() {
  const { isLoaded, user } = useUser();
  if (!isLoaded || hasPremiumAccess(user?.publicMetadata)) return null;

  return (
    <>
      <Script
        id="google-adsense"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4986824072769594"
        crossOrigin="anonymous"
        strategy="afterInteractive"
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
    </>
  );
}
