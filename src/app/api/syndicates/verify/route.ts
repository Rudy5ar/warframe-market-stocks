import "server-only";

import { checkBotId } from "botid/server";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  fastRefreshTopOrders,
  loadSyndicateCatalogItems,
  resolveSyndicateIndex,
} from "@/lib/scan/fastSyndicateRefresh";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const TOP_VERIFY_LIMIT = 12;
const COOLDOWN_MS = 180_000;

const lastVerifyByScope = new Map<string, number>();

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const botCheck = await checkBotId();
    if (botCheck.isBot) {
      return NextResponse.json(
        { ok: false, error: "Automated requests are not allowed." },
        { status: 403 },
      );
    }

    const body = (await request.json().catch(() => null)) as {
      syndicate?: unknown;
      urlNames?: unknown;
      scopeKey?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
    }

    const supabase = createServiceClient();
    const allSyndicateItems = await loadSyndicateCatalogItems();
    const allowedSyndicateUrls = new Set(allSyndicateItems.map((item) => item.urlName));

    let scopeKey: string;
    let targetUrls: string[];

    if (Array.isArray(body.urlNames)) {
      const requested = [
        ...new Set(
          body.urlNames.filter(
            (value): value is string =>
              typeof value === "string" && allowedSyndicateUrls.has(value.trim().toLowerCase()),
          ),
        ),
      ].slice(0, TOP_VERIFY_LIMIT);

      if (requested.length === 0) {
        return NextResponse.json(
          { ok: false, error: "No valid syndicate mods provided" },
          { status: 400 },
        );
      }

      targetUrls = requested;
      scopeKey =
        typeof body.scopeKey === "string" && body.scopeKey.trim().length > 0
          ? `custom:${body.scopeKey.trim().slice(0, 64)}`
          : `custom:${requested.join(",")}`;
    } else if (typeof body.syndicate === "string") {
      const resolved = resolveSyndicateIndex(body.syndicate);
      if (!resolved) {
        return NextResponse.json({ ok: false, error: "Unknown syndicate" }, { status: 400 });
      }

      const syndicateUrls = allSyndicateItems
        .filter((item) => item.syndicateIndices.includes(resolved.index))
        .map((item) => item.urlName);

      if (syndicateUrls.length === 0) {
        return NextResponse.json({
          ok: true,
          syndicate: resolved.name,
          cached: true,
          refreshedAt: new Date().toISOString(),
          items: [],
        });
      }

      const { data: snaps, error: snapError } = await supabase
        .from("item_snapshots")
        .select("url_name, lowest_sell, volume_48h")
        .in("url_name", syndicateUrls);

      if (snapError) {
        throw new Error(`Failed to read snapshots: ${snapError.message}`);
      }

      const snapByUrl = new Map((snaps ?? []).map((row) => [row.url_name, row]));
      const ranked = [...syndicateUrls].sort((a, b) => {
        const aSnap = snapByUrl.get(a);
        const bSnap = snapByUrl.get(b);
        const aLiquid = (aSnap?.volume_48h ?? 0) >= 5 ? 1 : 0;
        const bLiquid = (bSnap?.volume_48h ?? 0) >= 5 ? 1 : 0;
        if (bLiquid !== aLiquid) return bLiquid - aLiquid;
        return (bSnap?.lowest_sell ?? -1) - (aSnap?.lowest_sell ?? -1);
      });

      targetUrls = ranked.slice(0, TOP_VERIFY_LIMIT);
      scopeKey = `syndicate:${resolved.name}`;
    } else {
      return NextResponse.json(
        { ok: false, error: "Provide syndicate or urlNames" },
        { status: 400 },
      );
    }

    const { data: targetSnaps, error: targetError } = await supabase
      .from("item_snapshots")
      .select("url_name, lowest_sell, highest_buy, spread, roi_pct, scanned_at")
      .in("url_name", targetUrls);

    if (targetError) {
      throw new Error(`Failed to read snapshots: ${targetError.message}`);
    }

    const snapByUrl = new Map((targetSnaps ?? []).map((row) => [row.url_name, row]));
    const now = Date.now();
    const lastRun = lastVerifyByScope.get(scopeKey) ?? 0;

    // Respect DB freshness across serverless instances: if all targets were scanned < 3m ago, return DB rows.
    const allAlreadyFresh = targetUrls.every((urlName) => {
      const scannedAt = snapByUrl.get(urlName)?.scanned_at;
      return scannedAt ? now - new Date(scannedAt).getTime() < COOLDOWN_MS : false;
    });

    if (now - lastRun < COOLDOWN_MS || allAlreadyFresh) {
      return NextResponse.json({
        ok: true,
        cached: true,
        refreshedAt: new Date().toISOString(),
        items: targetUrls.map((urlName) => {
          const snap = snapByUrl.get(urlName);
          const nextSell =
            snap?.lowest_sell != null && snap?.spread != null
              ? snap.lowest_sell + snap.spread
              : null;
          const topSells =
            snap?.lowest_sell != null
              ? nextSell != null
                ? [snap.lowest_sell, nextSell]
                : [snap.lowest_sell]
              : [];
          return {
            urlName,
            lowestSell: snap?.lowest_sell ?? null,
            topSells,
            highestBuy: snap?.highest_buy ?? null,
            spread: snap?.spread ?? null,
            roiPct: snap?.roi_pct ?? null,
            scannedAt: snap?.scanned_at ?? new Date().toISOString(),
          };
        }),
      });
    }

    lastVerifyByScope.set(scopeKey, now);

    const summary = await fastRefreshTopOrders(supabase, targetUrls, {
      timeBudgetMs: 18_000,
    });

    for (const item of summary.items) {
      revalidatePath(`/items/${item.urlName}`);
    }

    return NextResponse.json({
      ok: true,
      cached: false,
      refreshedAt: new Date().toISOString(),
      items: summary.items,
      failedCount: summary.failed.length,
      durationMs: summary.durationMs,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
