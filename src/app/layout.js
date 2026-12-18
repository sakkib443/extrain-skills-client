import { Suspense } from "react";
import { Anek_Bangla, Poppins } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Navbar from "../components/sheard/Navbar";
import Footer from "@/components/sheard/Footer";
import TopHeader from "@/components/sheard/TopHeader";
import ReduxProviderWrapper from "@/components/ReduxProvaiderWrapper";
import { LanguageProvider } from "@/context/LanguageContext";
import { SettingsProvider } from "@/context/SettingsContext";
import ViewBar from "@/components/Shared/ViewBar";
import MouseCursorEffect from "@/components/ui/MouseCursorEffect";
import FacebookPixel from "@/components/sheard/FacebookPixel";

// One family for Bangla and English across the whole site
const anek = Anek_Bangla({
  subsets: ["bengali", "latin"],
  variable: "--font-anek",
});
// Only used by the certificate template
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  preload: false,
});

export const metadata = {
  title: "Extrain Skills",
  description:
    "Extrain Skills — transforming your business into a trusted brand with premium, high-converting websites. Your ultimate partner for secure web engineering and digital growth.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="bn"
      className={`${anek.variable} ${poppins.variable}`}
    >
      <head>
        {/* Meta Pixel Code */}
        <Script id="fb-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1347844743764522');
            fbq('track', 'PageView');
          `}
        </Script>
      </head>
      <body className="antialiased">
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1347844743764522&ev=PageView&noscript=1"
          />
        </noscript>
        <ReduxProviderWrapper>
          <LanguageProvider>
            <SettingsProvider>
              <Suspense fallback={null}>
                <FacebookPixel />
              </Suspense>
              <MouseCursorEffect />
              {children}
              <ViewBar />
            </SettingsProvider>
          </LanguageProvider>
        </ReduxProviderWrapper>
      </body>
    </html>
  );
}
