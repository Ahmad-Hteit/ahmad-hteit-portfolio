import type { Metadata, Viewport } from "next";
import { Caveat, Hanken_Grotesk, Martian_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { profile, site } from "@/content/profile";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Display face: the only preloaded font. Variable with wdth + wght axes.
const martian = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
  preload: false,
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: site.title,
  description: profile.summary,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.links.linkedin }],
  openGraph: {
    type: "profile",
    url: "/",
    title: site.title,
    description: profile.summary,
    siteName: profile.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: profile.summary,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070A10",
  colorScheme: "dark",
};

/**
 * Runs before first paint: flags motion support and whether the boot sequence should show
 * (first visit this session, motion allowed). CSS reads these flags, so nothing flashes.
 */
const bootScript = `(function(){try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-ok');if(!sessionStorage.getItem('ah-boot-seen')){d.setAttribute('data-boot','');sessionStorage.setItem('ah-boot-seen','1');}}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${martian.variable} ${hanken.variable} ${caveat.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {children}
        {/* Only on Vercel: elsewhere the /_vercel/* scripts don't exist and would 404. */}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
