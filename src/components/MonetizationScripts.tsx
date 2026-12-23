"use client";

import Script from "next/script";
import { useUser } from "@clerk/nextjs";
import { hasPremiumAccess } from "@/lib/premium";

export function MonetizationScripts() {
  const { isLoaded, user } = useUser();
  if (!isLoaded || hasPremiumAccess(user?.publicMetadata)) return null;

  return (
    <>
      {/* Adsterra Native Banner */}
      <Script
        id="adsterra-native-banner"
        src="https://5auwal.org/21/495778cdd305ad610907a57179fa21a1.js"
        data-cfasync="false"
        strategy="afterInteractive"
      />
      <div id="container-495778cdd305ad610907a57179fa21a1" />

      {/* Adsterra Popunder */}
      <Script
        id="adsterra-popunder"
        src="https://absoluud.org/1/91d4abd0cb17a567c0304ef9735f57a2"
        data-cfasync="false"
        strategy="afterInteractive"
      />

      {/* Adsterra Social Bar */}
      <Script
        id="adsterra-social-bar"
        src="https://bauval.org/14/c1e1d537d31fa2d11557ba99e09b425f"
        data-cfasync="false"
        strategy="afterInteractive"
      />

      {/* Adsterra SmartLink: https://araphn.org/4/3d0e3f7813764ccab30c7128428cfc6c */}

      {/* Previously used provider code:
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
      */}
    </>
  );
}
