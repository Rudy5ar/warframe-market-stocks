import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";

import { AlertsTable } from "@/components/AlertsList";
import { WatchlistToggleButton } from "@/components/WatchlistForms";
import { CopyWhisperButton } from "@/components/ui/CopyWhisperButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ItemPreviewThumb } from "@/components/ui/ItemPreviewThumb";
import { PlatValue } from "@/components/ui/PlatValue";
import { Sparkline } from "@/components/ui/Sparkline";
import { TableShell, Th, Tr } from "@/components/ui/TableShell";
import { getItemDetail } from "@/lib/dashboard";
import {
  formatDateTime,
  formatItemName,
  formatRelativeTime,
  formatVolume,
  wfmItemUrl,
} from "@/lib/format";
import { nextSellPrice } from "@/lib/market/spread";
import { createServiceClient, getAuthUser } from "@/lib/supabase/server";
import { buildWfmWhisper, getLiveTopOrders } from "@/lib/wfm/live";

export const dynamic = "force-dynamic";

interface ItemPageProps {
  params: Promise<{ urlName: string }>;
}

const STALE_SNAPSHOT_MS = 10 * 60 * 1000;

export default async function ItemDetailPage({ params }: ItemPageProps) {
  const { urlName } = await params;
  const normalized = urlName.trim().toLowerCase();
  const [item, liveTop, user] = await Promise.all([
    getItemDetail(normalized),
    getLiveTopOrders(normalized),
    getAuthUser(),
  ]);

  if (!item) {
    notFound();
  }

  const liveIngameSells = (liveTop?.sell ?? []).filter((o) => o.user.status === "ingame");
  const liveIngameBuys = (liveTop?.buy ?? []).filter((o) => o.user.status === "ingame");
  const liveLowestSell = liveIngameSells[0]?.platinum ?? liveTop?.sell[0]?.platinum ?? item.lowestSell;
  const liveNextSell = liveIngameSells[1]?.platinum ?? null;
  const liveHighestBuy = liveIngameBuys[0]?.platinum ?? liveTop?.buy[0]?.platinum ?? item.highestBuy;
  const liveSpread =
    liveLowestSell !== null && liveNextSell !== null ? liveNextSell - liveLowestSell : item.spread;

  // Keep Supabase fresh whenever a viewed item's stored snapshot is >10 min old.
  const snapshotAgeMs = item.scannedAt
    ? Date.now() - new Date(item.scannedAt).getTime()
    : Number.POSITIVE_INFINITY;
  if (item.exists && liveTop && liveIngameSells.length > 0 && snapshotAgeMs > STALE_SNAPSHOT_MS) {
    const roiPct =
      liveLowestSell && liveSpread !== null && liveLowestSell > 0
        ? (liveSpread / liveLowestSell) * 100
        : null;
    const payload = {
      url_name: item.urlName,
      lowest_sell: liveLowestSell,
      highest_buy: liveHighestBuy,
      spread: liveSpread,
      roi_pct: roiPct,
      median_48h: item.median48h,
      volume_48h: item.volume48h,
      scanned_at: liveTop.fetchedAt,
    };
    after(async () => {
      const supabase = createServiceClient();
      const { error } = await supabase
        .from("item_snapshots")
        .upsert(payload, { onConflict: "url_name" });
      if (error) {
        console.error(`[item-page] snapshot refresh failed for ${item.urlName}: ${error.message}`);
      }
    });
  }

  const diffPct =
    liveLowestSell !== null && item.median48h !== null && item.median48h > 0
      ? Math.round(((liveLowestSell - item.median48h) / item.median48h) * 100)
      : null;

  const diffTone =
    diffPct !== null
      ? diffPct <= -10
        ? "text-teal"
        : diffPct >= 15
          ? "text-red"
          : "text-platinum"
      : "text-platinum-faint";

  const sparkValues = [...item.history].reverse().map((point) => point.lowestSell);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/"
        className="desk-interactive font-display inline-flex w-fit items-center gap-2 text-xs font-bold tracking-wider text-platinum-dim uppercase hover:text-cyan"
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden />
        Back to Desk
      </Link>

      {/* Item Codex Masthead */}
      <section className="flex flex-wrap items-start justify-between gap-4 border-b border-line-strong pb-6">
        <div className="flex items-start gap-4">
          <ItemPreviewThumb
            urlName={item.urlName}
            itemName={item.itemName}
            thumb={item.thumb}
            size={64}
          />
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="heading-1">{item.itemName}</h1>
              {liveTop ? (
                <span className="font-display inline-flex items-center gap-1.5 border border-teal/50 bg-teal/12 px-2.5 py-0.5 text-xs font-bold tracking-wider text-teal uppercase">
                  <span className="h-1.5 w-1.5 rotate-45 bg-teal" aria-hidden />
                  Live orders
                </span>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              {!item.exists ? (
                <span className="font-display font-bold tracking-wider text-amber uppercase">
                  Not yet in catalog
                </span>
              ) : (
                <a
                  href={wfmItemUrl(item.urlName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="desk-interactive inline-flex items-center gap-1 font-semibold text-cyan hover:text-cyan-bright hover:underline"
                >
                  Open on warframe.market
                  <ExternalLink size={13} strokeWidth={1.75} aria-hidden />
                </a>
              )}
              <span className="caption-1">Click reticle frame to inspect full card</span>
            </div>
          </div>
        </div>

        {user ? (
          <WatchlistToggleButton urlName={item.urlName} isWatchlisted={item.isWatchlisted} />
        ) : (
          <Link
            href={`/login?next=${encodeURIComponent(`/items/${item.urlName}`)}`}
            className="desk-interactive font-display inline-flex min-h-10 items-center bg-cyan px-4 text-xs font-bold tracking-wider text-void uppercase wf-chamfer-sm hover:bg-cyan-bright"
          >
            Sign in to pin
          </Link>
        )}
      </section>

      {/* Unified Telemetry Strip + Recent Price Curve */}
      <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
        <div className="grid grid-cols-2 divide-x divide-y divide-line overflow-hidden border border-line-strong bg-void-raised sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
          <div className="px-4 py-3.5">
            <div className="label-1 text-cyan">{liveTop ? "Live sell" : "Lowest sell"}</div>
            <div className="mt-1.5">
              <PlatValue value={liveLowestSell} className="text-lg font-semibold text-platinum" />
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="label-1">48h median</div>
            <div className="mt-1.5">
              <PlatValue value={item.median48h} className="text-lg font-semibold text-platinum" />
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="label-1">vs 48h avg</div>
            <div className={`font-mono-num mt-1.5 text-lg font-semibold ${diffTone}`}>
              {diffPct !== null ? `${diffPct > 0 ? "+" : ""}${diffPct}%` : "—"}
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="label-1">Highest buy</div>
            <div className="mt-1.5">
              <PlatValue value={liveHighestBuy} className="text-lg font-semibold text-platinum" />
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="label-1">Next spread</div>
            <div className="mt-1.5">
              <PlatValue value={liveSpread} className="text-lg font-semibold text-platinum" />
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="label-1">48h volume</div>
            <div className="font-mono-num mt-1.5 text-lg font-semibold text-platinum">
              {formatVolume(item.volume48h)}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border border-line-strong bg-void-raised px-4 py-3.5">
          <span className="label-1">Recent price curve</span>
          {sparkValues.filter((v) => v !== null).length >= 2 ? (
            <Sparkline values={sparkValues} className="h-10 w-full text-cyan" />
          ) : (
            <span className="caption-1">Needs 2+ scans</span>
          )}
        </div>
      </div>

      {/* Live Sellers Ladder */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="heading-2">Live sellers on warframe.market</h2>
          {liveTop ? (
            <span className="font-mono-num caption-1">
              Fetched {formatRelativeTime(liveTop.fetchedAt)} · 60s cache
            </span>
          ) : null}
        </div>
        {!liveTop || liveTop.sell.length === 0 ? (
          <EmptyState>No online sell orders found right now on warframe.market.</EmptyState>
        ) : (
          <TableShell minWidth="560px">
            <thead>
              <tr>
                <Th>Seller</Th>
                <Th>Status</Th>
                <Th align="right">Price</Th>
                <Th align="right">Rank</Th>
                <Th align="right">Qty</Th>
                <Th align="right">Whisper</Th>
              </tr>
            </thead>
            <tbody>
              {liveTop.sell.map((order, idx) => {
                const isIngame = order.user.status === "ingame";
                const whisper = buildWfmWhisper(
                  order.user.ingameName,
                  item.itemName,
                  order.platinum,
                  order.rank,
                );
                return (
                  <Tr key={order.id}>
                    <td className="px-4 py-3 font-medium text-platinum">{order.user.ingameName}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-display inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs font-bold tracking-wider uppercase ${
                          isIngame
                            ? "border-teal/50 bg-teal/12 text-teal"
                            : "border-cyan/45 bg-cyan/10 text-cyan"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rotate-45 ${isIngame ? "bg-teal" : "bg-cyan"}`}
                          aria-hidden
                        />
                        {isIngame ? "In game" : "Online (site)"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <PlatValue value={order.platinum} className="font-semibold text-platinum" />
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                      {order.rank !== null ? `R${order.rank}` : "—"}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                      {order.quantity}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <CopyWhisperButton whisper={whisper} prominent={idx === 0} compact />
                    </td>
                  </Tr>
                );
              })}
            </tbody>
          </TableShell>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="heading-2">Scan history</h2>
        {item.history.length === 0 ? (
          <EmptyState>No history recorded yet.</EmptyState>
        ) : (
          <TableShell minWidth="680px">
            <thead>
              <tr>
                <Th>Scanned</Th>
                <Th align="right">Lowest sell</Th>
                <Th align="right">Next ask</Th>
                <Th align="right">Highest buy</Th>
                <Th align="right">Spread</Th>
                <Th align="right">Median 48h</Th>
                <Th align="right">Vol 48h</Th>
              </tr>
            </thead>
            <tbody>
              {item.history.map((point) => (
                <Tr key={point.scannedAt}>
                  <td className="font-mono-num caption-1 px-4 py-3">
                    {formatDateTime(point.scannedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue value={point.lowestSell} className="font-semibold text-platinum" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue
                      value={nextSellPrice(point.lowestSell, point.spread)}
                      className="text-platinum-dim"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue value={point.highestBuy} className="text-platinum-dim" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue value={point.spread} className="text-cyan" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PlatValue value={point.median48h} className="text-platinum-dim" />
                  </td>
                  <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                    {formatVolume(point.volume48h)}
                  </td>
                </Tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="heading-2">Recent alerts</h2>
        <AlertsTable rows={item.alerts} />
      </section>
    </div>
  );
}

export async function generateMetadata({ params }: ItemPageProps) {
  const { urlName } = await params;
  return { title: formatItemName(urlName) };
}
