import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { SiteHeader } from "@/components/SiteHeader";

import "./globals.css";

const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Tenno Desk — Warframe Market Companion",
    template: "%s — Tenno Desk",
  },
  description:
    "Second-monitor Warframe.market PC companion: live in-game listings with 1-click whispers, Syndicate standing cash-ins, Baro Ducats per plat, Relics EV, and Mod Stash.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${chakraPetch.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-void text-platinum">
        <div className="flex min-h-screen flex-col">
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          <main
            id="main-content"
            className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
