import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AlertsTable } from "@/components/AlertsList";
import { ItemWatchlistControl } from "@/components/ItemWatchlistControl";
import { CopyNameButton } from "@/components/ui/CopyNameButton";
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
import { buildWfmWhisper, computeLiveOrderMetrics, getLiveTopOrders } from "@/lib/wfm/live";

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

interface ItemPageProps {
  params: Promise<{ urlName: string }>;
}

export default async function ItemDetailPage({ params }: ItemPageProps) {
  const { urlName } = await params;
  const normalized = urlName.trim().toLowerCase();
  const [item, liveTop] = await Promise.all([
    getItemDetail(normalized),
    getLiveTopOrders(normalized),
  ]);

  if (!item) {
    notFound();
  }

  const liveMetrics = liveTop ? computeLiveOrderMetrics(liveTop.sell, liveTop.buy) : null;
  const liveLowestSell = liveMetrics?.lowestSell ?? liveTop?.sell[0]?.platinum ?? item.lowestSell;
  const liveHighestBuy = liveMetrics?.highestBuy ?? liveTop?.buy[0]?.platinum ?? item.highestBuy;
  const liveSpread = liveMetrics?.spread ?? item.spread;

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
        className="desk-interactive inline-flex w-fit items-center gap-1.5 text-xs font-medium text-platinum-dim hover:text-cyan"
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden />
        Back to Desk
      </Link>

      {/* Item Header */}
      <section className="flex flex-wrap items-start justify-between gap-4 pb-2">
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
                <span className="text-xs font-medium text-teal">
                  Live orders
                </span>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              {!item.exists ? (
                <span className="font-medium text-amber">Not yet in catalog</span>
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
              <CopyNameButton value={item.itemName} label="Copy name" />
              <span className="caption-1">Click image to inspect full card</span>
            </div>
          </div>
        </div>

        <ItemWatchlistControl urlName={item.urlName} />
      </section>

      {/* Summary Strip + Recent Price Curve */}
      <div className="grid divide-y divide-line/60 border-y border-line/70 lg:grid-cols-[1fr_240px] lg:divide-x lg:divide-y-0">
        <div className="grid grid-cols-2 divide-x divide-y divide-line/50 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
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

        <div className="flex flex-col justify-between gap-2 px-4 py-3.5">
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
              Fetched {formatRelativeTime(liveTop.fetchedAt)} · 5m cache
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
                        className={`text-xs font-medium ${
                          isIngame ? "text-teal" : "text-cyan"
                        }`}
                      >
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

      {/* Live Instant Buyers (useful when cashing out Syndicate augments) */}
      {liveTop && liveTop.buy.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="heading-2">Top instant buyers on warframe.market</h2>
            <span className="font-mono-num caption-1">
              Highest live buy orders · 5m cache
            </span>
          </div>
          <TableShell minWidth="480px">
            <thead>
              <tr>
                <Th>Buyer</Th>
                <Th>Status</Th>
                <Th align="right">Offer</Th>
                <Th align="right">Rank</Th>
                <Th align="right">Qty</Th>
              </tr>
            </thead>
            <tbody>
              {liveTop.buy.slice(0, 5).map((order) => {
                const isIngame = order.user.status === "ingame";
                return (
                  <Tr key={order.id}>
                    <td className="px-4 py-3 font-medium text-platinum">
                      {order.user.ingameName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium ${
                          isIngame ? "text-teal" : "text-cyan"
                        }`}
                      >
                        {isIngame ? "In game" : "Online (site)"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <PlatValue value={order.platinum} className="font-semibold text-gold" />
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                      {order.rank !== null ? `R${order.rank}` : "—"}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right text-platinum-dim">
                      {order.quantity}
                    </td>
                  </Tr>
                );
              })}
            </tbody>
          </TableShell>
        </section>
      ) : null}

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
