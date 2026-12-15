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
          backgroundColor: "#0A0E16",
          color: "#E9EFF7",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          borderTop: "4px solid #5BB3D6",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #1F2B3F",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: 30, fontWeight: 700 }}>
            <span>Tenno</span>
            <span style={{ color: "#5BB3D6" }}>Desk</span>
          </div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 18,
              color: "#8195B0",
              letterSpacing: "0.06em",
            }}
          >
            WARFRAME.MARKET · PC
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "940px" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
            Live Deals, Syndicate Cash-Ins &amp; Baro Ducats
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.4,
              color: "#A8B7CC",
            }}
          >
            Second-monitor Warframe trading desk with 1-click whispers, 48h median spreads,
            unvaulted Relic EV, and Mod Stash tracking.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #1F2B3F",
            paddingTop: "24px",
            fontFamily: "monospace",
            fontSize: 18,
            color: "#8195B0",
          }}
        >
          <span>warframe-market-stocks.vercel.app</span>
          <span style={{ color: "#63B995" }}>LIVE IN-GAME LISTINGS · 48H MEDIANS</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
