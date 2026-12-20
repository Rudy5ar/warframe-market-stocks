import type { Metadata } from "next";
import Link from "next/link";
import { Barlow, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

import { SiteHeader } from "@/components/SiteHeader";

import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://warframe-market-stocks.vercel.app"),
  title: {
    default: "Tenno Desk | Warframe Market Companion",
    template: "%s | Tenno Desk",
  },
  description:
    "Second-monitor Warframe.market PC companion: live in-game listings with 1-click whispers, Syndicate 25k standing cash-ins, Baro Ducats per plat, Relics EV, and Mod Stash.",
  openGraph: {
    title: "Tenno Desk | Warframe Market Companion",
    description:
      "Live Warframe.market PC deals with 1-click whispers, Syndicate standing cash-ins, Baro Ducats per plat, Relics EV, and Mod Stash.",
    url: "https://warframe-market-stocks.vercel.app",
    siteName: "Tenno Desk",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tenno Desk | Warframe Market Companion",
    description:
      "Live Warframe.market PC deals with 1-click whispers, Syndicate standing cash-ins, Baro Ducats per plat, Relics EV, and Mod Stash.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-void text-platinum">
        <div className="flex min-h-screen flex-col">
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          <main
            id="main-content"
            className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8"
          >
            {children}
          </main>
          <footer className="border-t border-line/50 bg-void-inset">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-platinum-faint sm:px-6 lg:px-8">
              <span>Tenno Desk · Warframe.market PC</span>
              <nav aria-label="Secondary" className="flex flex-wrap items-center gap-4">
                <Link href="/syndicates" className="hover:text-cyan">
                  All Syndicates
                </Link>
                <Link href="/watchlist" className="hover:text-cyan">
                  Watchlist
                </Link>
                <Link href="/alerts" className="hover:text-cyan">
                  Alerts
                </Link>
                <Link href="/status" className="hover:text-cyan">
                  Scan status
                </Link>
              </nav>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
