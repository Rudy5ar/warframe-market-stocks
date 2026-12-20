import { ImageResponse } from "next/og";

export const alt = "Tenno Desk | Warframe Market Companion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#111113",
          color: "#EDEDEB",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          borderTop: "4px solid #D8B35A",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #27272C",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: 30, fontWeight: 700 }}>
            <span>Tenno</span>
            <span style={{ color: "#D8B35A" }}>Desk</span>
          </div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 18,
              color: "#6F6E6A",
              letterSpacing: "0.06em",
            }}
          >
            WARFRAME.MARKET · PC
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "940px" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
            Syndicate Cash-Ins, Baro Ducats &amp; Relics
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.4,
              color: "#9E9D99",
            }}
          >
            Warframe.market PC prices for Syndicate augments, Baro ducat fodder, unvaulted Relic
            EV, and live in-game listings.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #27272C",
            paddingTop: "24px",
            fontFamily: "monospace",
            fontSize: 18,
            color: "#6F6E6A",
          }}
        >
          <span>warframe-market-stocks.vercel.app</span>
          <span style={{ color: "#5CB88A" }}>LIVE IN-GAME LISTINGS · 48H MEDIANS</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
