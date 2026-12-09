import type { Metadata } from "next";
import { Azeret_Mono, Exo_2, Rajdhani } from "next/font/google";

import { SiteHeader } from "@/components/SiteHeader";

import "./globals.css";

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const exo2 = Exo_2({
  variable: "--font-exo-2",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const azeretMono = Azeret_Mono({
  variable: "--font-azeret-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Tenno Desk — Origin System Market Console",
    template: "%s — Tenno Desk",
  },
  description:
    "Second-monitor Warframe.market PC console: live in-game deal intercept with 1-click whispers, Syndicate 25k standing cash-ins, Baro Ducats per plat, Relics EV, and Mod Stash.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${rajdhani.variable} ${exo2.variable} ${azeretMono.variable}`}
    >
      <body className="min-h-screen bg-void text-platinum">
        <div className="flex min-h-screen flex-col">
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          <main
            id="main-content"
            className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
          >
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
