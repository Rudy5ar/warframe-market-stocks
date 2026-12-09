import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HomeWorkbench } from "@/components/HomeWorkbench";
import { CopyWhisperButton } from "@/components/ui/CopyWhisperButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ItemPreviewThumb } from "@/components/ui/ItemPreviewThumb";
import { PlatValue } from "@/components/ui/PlatValue";
import { Sparkline } from "@/components/ui/Sparkline";
import { WfmLink } from "@/components/ui/WfmLink";
import { getHomeBriefing } from "@/lib/dashboard";
import type { DealRow } from "@/lib/dashboard/types";
import { formatPlatinum, formatRelativeTime } from "@/lib/format";
import { getAuthUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function dealTone(deal: DealRow) {
  const isSpike = deal.call === "spike";
  const badgeText =
    deal.diffPct !== null
      ? isSpike
        ? `Sell +${deal.diffPct}%`
        : `Cheap ${deal.diffPct}%`
      : isSpike
        ? "Sell high"
        : "Grab cheap";
  const badgeClass = isSpike
    ? "border-red/50 bg-red/12 text-red"
    : "border-teal/50 bg-teal/12 text-teal";
  const sparkClass = isSpike ? "text-red" : "text-teal";
  const priceClass = isSpike ? "text-gold" : "text-platinum";
  return { isSpike, badgeText, badgeClass, sparkClass, priceClass };
}

export default async function HomePage() {
  const [briefing, user] = await Promise.all([getHomeBriefing(), getAuthUser()]);

  return (
    <div className="flex flex-col gap-6">
      {/* Foundry Command Strip */}
      <section className="flex flex-col justify-between gap-4 border-b border-line-strong pb-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h1 className="heading-1">Orbiter Market Console</h1>
          <p className="body-1 mt-1.5">
            Live in-game listings benchmarked against 48h medians on the left, Syndicate, Baro
            Ducat, Relic, and Mod yields on the right. Select any item frame to inspect its card.
          </p>
        </div>

        <Link
          href="/flips"
          className="desk-interactive group inline-flex shrink-0 flex-wrap items-center gap-4 border border-line-strong bg-void-raised px-4 py-2.5 hover:border-cyan"
        >
          <span className="inline-flex items-center gap-2 text-xs">
            <span className="h-1.5 w-1.5 rotate-45 bg-teal" aria-hidden />
            <span className="label-1">Live</span>
            <span className="font-mono-num font-semibold text-teal">{briefing.liveCount}</span>
          </span>
          <span className="h-4 w-px bg-line-strong" aria-hidden />
          <span className="inline-flex items-center gap-2 text-xs">
            <span className="label-1">Cheap</span>
            <span className="font-mono-num font-semibold text-cyan">{briefing.cheapCount}</span>
          </span>
          <span className="h-4 w-px bg-line-strong" aria-hidden />
          <span className="inline-flex items-center gap-2 text-xs">
            <span className="label-1">Spiking</span>
            <span className="font-mono-num font-semibold text-red">{briefing.spikeCount}</span>
          </span>
          <ArrowRight
            size={14}
            strokeWidth={1.75}
            className="text-platinum-faint group-hover:text-cyan"
            aria-hidden
          />
        </Link>
      </section>

      {/* Split-Screen Second-Monitor Layout: Live Intercept Rail (Left) + Farming Arsenal (Right) */}
      <div className="grid items-start gap-6 xl:grid-cols-[400px_1fr]">
        {/* Left Column: Live Deal Intercept Transmissions */}
        <section aria-label="Live deal intercept" className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-line pb-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rotate-45 bg-cyan" aria-hidden />
              <h2 className="heading-2">Live Intercept</h2>
            </div>
            <Link
              href="/flips"
              className="desk-interactive font-display inline-flex items-center gap-1 text-xs font-bold tracking-wider text-cyan uppercase hover:text-cyan-bright"
            >
              All deals
              <ArrowRight size={13} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>

          {briefing.spotlightDeals.length === 0 ? (
            <EmptyState>
              No liquid deals detected right this moment. Open{" "}
              <Link href="/flips" className="font-semibold text-cyan hover:underline">
                Deals
              </Link>{" "}
              to scan cached bargains and ask spreads.
            </EmptyState>
          ) : (
            <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-1">
              {briefing.spotlightDeals.map((deal, index) => {
                const { isSpike, badgeText, badgeClass, sparkClass, priceClass } = dealTone(deal);
                const isLead = index === 0;
                return (
                  <div
                    key={deal.urlName}
                    className={`p-px wf-chamfer ${isLead ? "bg-cyan/60" : "bg-line-strong"}`}
                  >
                    <article className="flex h-full flex-col justify-between gap-4 bg-void-raised p-4 wf-chamfer">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <ItemPreviewThumb
                            urlName={deal.urlName}
                            itemName={deal.itemName}
                            thumb={deal.thumb}
                            size={44}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/items/${deal.urlName}`}
                              className="desk-interactive title-1 block truncate hover:text-cyan"
                            >
                              {deal.itemName}
                            </Link>
                            <p className="font-mono-num caption-1 mt-0.5 truncate">
                              {deal.median48h !== null
                                ? `avg ${formatPlatinum(Math.round(deal.median48h))} · `
                                : ""}
                              {deal.volume48h} vol
                              {deal.isLive ? ` · ${formatRelativeTime(deal.scannedAt)}` : ""}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`font-display shrink-0 border px-2 py-0.5 text-xs font-bold tracking-wider uppercase ${badgeClass}`}
                        >
                          {badgeText}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 border border-line bg-void-inset px-3 py-2.5">
                        <PlatValue
                          value={deal.lowestSell}
                          className={`text-2xl font-bold ${priceClass}`}
                        />
                        {deal.sparkline && deal.sparkline.length >= 2 ? (
                          <Sparkline
                            values={deal.sparkline}
                            className={`h-8 w-24 ${sparkClass}`}
                          />
                        ) : (
                          <div className="text-right">
                            <div className={`font-mono-num text-xs font-semibold ${sparkClass}`}>
                              {deal.diffPlat !== null
                                ? `${deal.diffPlat > 0 ? "+" : ""}${deal.diffPlat}p`
                                : "—"}
                            </div>
                            <div className="caption-1 truncate max-w-[140px]">
                              {deal.isLive && deal.sellerName
                                ? deal.sellerName
                                : isSpike
                                  ? "Above 48h avg"
                                  : "Below 48h avg"}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {deal.whisper ? (
                          <div className="flex-1">
                            <CopyWhisperButton
                              whisper={deal.whisper}
                              prominent={isLead}
                              compact={!isLead}
                              fullWidth
                            />
                          </div>
                        ) : null}
                        <WfmLink urlName={deal.urlName} itemName={deal.itemName} label="WFM" />
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Farming Arsenal Console */}
        <HomeWorkbench
          syndicates={briefing.syndicates}
          ducatJunk={briefing.ducatJunk}
          ducatSell={briefing.ducatSell}
          relics={briefing.relics}
          stashListMods={briefing.stashListMods}
          fodderMods={briefing.fodderMods}
          signedIn={Boolean(user)}
        />
      </div>
    </div>
  );
}
