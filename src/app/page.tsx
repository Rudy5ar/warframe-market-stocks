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
    ? "border-red/40 bg-red/12 text-red"
    : "border-teal/40 bg-teal/12 text-teal";
  const sparkClass = isSpike ? "text-red" : "text-teal";
  const priceClass = isSpike ? "text-gold" : "text-teal";
  return { isSpike, badgeText, badgeClass, sparkClass, priceClass };
}

export default async function HomePage() {
  const [briefing, user] = await Promise.all([getHomeBriefing(), getAuthUser()]);
  const [leadDeal, ...secondaryDeals] = briefing.spotlightDeals;

  return (
    <div className="flex flex-col gap-8">
      {/* Asymmetric Masthead + Unified Market Ticker Strip */}
      <section className="flex flex-col justify-between gap-4 border-b border-line pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h1 className="heading-1">Live trading desk</h1>
          <p className="body-1 mt-2">
            Just-posted in-game listings benchmarked against 48h medians, alongside hourly Baro
            Ducats, Syndicate cash-ins, and Relic EV. Click any item frame to inspect its card.
          </p>
        </div>

        <Link
          href="/flips"
          className="desk-interactive group grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-void-raised hover:border-gold/60 lg:shrink-0"
        >
          <div className="px-4 py-3">
            <div className="label-1 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden />
              Live
            </div>
            <div className="font-mono-num mt-1 text-base font-semibold text-teal">
              {briefing.liveCount}
            </div>
          </div>
          <div className="px-4 py-3">
            <div className="label-1">Cheap</div>
            <div className="font-mono-num mt-1 text-base font-semibold text-gold">
              {briefing.cheapCount}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <div className="label-1">Spiking</div>
              <div className="font-mono-num mt-1 text-base font-semibold text-red">
                {briefing.spikeCount}
              </div>
            </div>
            <ArrowRight
              size={15}
              strokeWidth={1.75}
              className="text-platinum-faint group-hover:text-gold"
              aria-hidden
            />
          </div>
        </Link>
      </section>

      {/* Asymmetric Spotlight: Lead Deal + Stacked Runners-Up */}
      {!leadDeal ? (
        <EmptyState>
          No liquid deals detected right this moment. Open{" "}
          <Link href="/flips" className="font-semibold text-gold hover:underline">
            Deals
          </Link>{" "}
          to inspect all cached bargains and ask spreads.
        </EmptyState>
      ) : (
        <section
          aria-label="Spotlight deals"
          className={
            secondaryDeals.length > 0
              ? "grid gap-4 lg:grid-cols-[1.2fr_1fr]"
              : "grid max-w-2xl"
          }
        >
          {(() => {
            const { isSpike, badgeText, badgeClass, sparkClass, priceClass } = dealTone(leadDeal);
            return (
              <article className="flex flex-col justify-between gap-6 rounded-lg border border-line-strong bg-void-raised p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-4">
                    <ItemPreviewThumb
                      urlName={leadDeal.urlName}
                      itemName={leadDeal.itemName}
                      thumb={leadDeal.thumb}
                      size={56}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="label-1 text-gold">Top conviction</span>
                        {leadDeal.isLive ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden />
                            {formatRelativeTime(leadDeal.scannedAt)}
                          </span>
                        ) : null}
                      </div>
                      <Link
                        href={`/items/${leadDeal.urlName}`}
                        className="desk-interactive heading-2 mt-1 block truncate hover:text-gold"
                      >
                        {leadDeal.itemName}
                      </Link>
                      <p className="font-mono-num caption-1 mt-1">
                        {leadDeal.median48h !== null
                          ? `48h avg ${formatPlatinum(Math.round(leadDeal.median48h))} · `
                          : ""}
                        {leadDeal.volume48h} vol
                        {leadDeal.isLive && leadDeal.sellerName
                          ? ` · ${leadDeal.sellerName}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono-num shrink-0 rounded border px-2.5 py-1 text-xs font-semibold ${badgeClass}`}
                  >
                    {badgeText}
                  </span>
                </div>

                {leadDeal.sparkline && leadDeal.sparkline.length >= 2 ? (
                  <div className="rounded border border-line bg-void-inset px-4 py-3">
                    <Sparkline values={leadDeal.sparkline} className={`h-12 w-full ${sparkClass}`} />
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded border border-line bg-void-inset px-4 py-3 text-xs text-platinum-dim">
                    <span>
                      {isSpike ? "Trading above 48h median" : "Listed below 48h median"}
                    </span>
                    <span className={`font-mono-num font-semibold ${sparkClass}`}>
                      {leadDeal.diffPlat !== null
                        ? `${leadDeal.diffPlat > 0 ? "+" : ""}${leadDeal.diffPlat}p delta`
                        : "—"}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <PlatValue
                    value={leadDeal.lowestSell}
                    className={`text-3xl font-bold ${priceClass}`}
                  />
                  <div className="flex items-center gap-2">
                    {leadDeal.whisper ? (
                      <CopyWhisperButton whisper={leadDeal.whisper} prominent />
                    ) : null}
                    <WfmLink urlName={leadDeal.urlName} itemName={leadDeal.itemName} label="WFM" />
                  </div>
                </div>
              </article>
            );
          })()}

          {secondaryDeals.length > 0 ? (
            <div className="flex flex-col divide-y divide-line overflow-hidden rounded-lg border border-line bg-void-raised">
              {secondaryDeals.map((deal) => {
                const { isSpike, badgeText, badgeClass, sparkClass, priceClass } = dealTone(deal);
                return (
                  <article
                    key={deal.urlName}
                    className="flex flex-1 flex-col justify-between gap-4 p-5"
                  >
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
                            className="desk-interactive title-1 block truncate hover:text-gold"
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
                        className={`font-mono-num shrink-0 rounded border px-2 py-0.5 text-xs font-semibold ${badgeClass}`}
                      >
                        {badgeText}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <PlatValue
                          value={deal.lowestSell}
                          className={`text-xl font-bold ${priceClass}`}
                        />
                        {deal.sparkline && deal.sparkline.length >= 2 ? (
                          <Sparkline
                            values={deal.sparkline}
                            className={`h-7 w-24 ${sparkClass}`}
                          />
                        ) : (
                          <span className="caption-1 truncate">
                            {deal.isLive && deal.sellerName
                              ? deal.sellerName
                              : isSpike
                                ? "Above 48h avg"
                                : "Below 48h avg"}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {deal.whisper ? <CopyWhisperButton whisper={deal.whisper} compact /> : null}
                        <WfmLink urlName={deal.urlName} itemName={deal.itemName} label="WFM" />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </section>
      )}

      {/* Full-Width Tabbed Farming Workbench */}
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
  );
}
