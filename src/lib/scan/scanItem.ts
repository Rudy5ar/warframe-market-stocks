import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import {
  DEFAULT_MIN_SNIPE_VOLUME,
  PRICE_DROP_RATIO,
  computeMedian48h,
  computeSpreadMetrics,
  computeVolume48h,
  isPriceDrop,
  isSpreadOpportunity,
} from "@/lib/market";
import type { SpreadMetrics } from "@/lib/market";
import type { Database } from "@/lib/supabase/database.types";
import { getItemOrders, getItemStatistics } from "@/lib/wfm";

function envFloat(name: string, fallback: number): number {
  const raw = process.env[name];
  const parsed = raw !== undefined ? Number.parseFloat(raw) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  const parsed = raw !== undefined ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

function envBool(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  return raw === "1" || raw.toLowerCase() === "true";
}

export interface ScanThresholds {
  minSpread: number;
  minRoiPct: number;
  priceDropFactor: number;
  minSnipeVolume: number;
  fetchStats: boolean;
}

export function readThresholds(): ScanThresholds {
  return {
    minSpread: envFloat("MIN_SPREAD", 5),
    minRoiPct: envFloat("MIN_ROI_PCT", 15),
    priceDropFactor: envFloat("PRICE_DROP_FACTOR", PRICE_DROP_RATIO),
    minSnipeVolume: envInt("MIN_SNIPE_VOLUME", DEFAULT_MIN_SNIPE_VOLUME),
    fetchStats: envBool("SCAN_STATS_EVERY_BATCH", true),
  };
}

export interface ScannedItemResult {
  urlName: string;
  spreadAlert: boolean;
  priceDropAlert: boolean;
}

const STATS_FRESH_MS = 12 * 60 * 60 * 1000;

export interface ExistingSnapshotMeta {
  median_48h: number | null;
  volume_48h: number | null;
  scanned_at: string;
}

export interface PreparedScanItem {
  urlName: string;
  snapshotRow: Database["public"]["Tables"]["item_snapshots"]["Insert"];
  spreadAlertRow: Database["public"]["Tables"]["alerts"]["Insert"] | null;
  priceDropAlertRow: Database["public"]["Tables"]["alerts"]["Insert"] | null;
}

export async function fetchAndComputeItemScan(
  urlName: string,
  thresholds: ScanThresholds,
  existingSnap: ExistingSnapshotMeta | null,
): Promise<PreparedScanItem> {
  const orders = await getItemOrders(urlName);
  const metrics: SpreadMetrics = computeSpreadMetrics(orders);

  let median48h: number | null = existingSnap?.median_48h ?? null;
  let volume48h: number | null = existingSnap?.volume_48h ?? null;

  const statsAgeMs = existingSnap?.scanned_at
    ? Date.now() - new Date(existingSnap.scanned_at).getTime()
    : Number.POSITIVE_INFINITY;
  const needStats =
    thresholds.fetchStats &&
    (median48h === null || volume48h === null || statsAgeMs > STATS_FRESH_MS);

  if (needStats) {
    const stats = await getItemStatistics(urlName);
    median48h = computeMedian48h(stats);
    volume48h = computeVolume48h(stats);
  }

  const scannedAt = new Date().toISOString();
  const snapshotRow: Database["public"]["Tables"]["item_snapshots"]["Insert"] = {
    url_name: urlName,
    lowest_sell: metrics.lowestSell,
    highest_buy: metrics.highestBuy,
    spread: metrics.spread,
    roi_pct: metrics.roiPct,
    median_48h: median48h,
    volume_48h: volume48h,
    scanned_at: scannedAt,
  };

  const spreadAlert = isSpreadOpportunity(
    metrics,
    { minSpread: thresholds.minSpread, minRoiPct: thresholds.minRoiPct },
    volume48h ?? undefined,
  );

  const priceDropAlert = isPriceDrop(metrics.lowestSell, median48h, {
    factor: thresholds.priceDropFactor,
    minVolume: thresholds.minSnipeVolume,
    volume: volume48h,
  });

  const spreadAlertRow: Database["public"]["Tables"]["alerts"]["Insert"] | null = spreadAlert
    ? {
        type: "spread",
        url_name: urlName,
        payload: {
          spread: metrics.spread,
          roi_pct: metrics.roiPct,
          lowest_sell: metrics.lowestSell,
          highest_buy: metrics.highestBuy,
        },
      }
    : null;

  const priceDropAlertRow: Database["public"]["Tables"]["alerts"]["Insert"] | null = priceDropAlert
    ? {
        type: "price_drop",
        url_name: urlName,
        payload: {
          lowest_sell: metrics.lowestSell,
          median_48h: median48h,
        },
      }
    : null;

  return {
    urlName,
    snapshotRow,
    spreadAlertRow,
    priceDropAlertRow,
  };
}

export async function persistPreparedScans(
  supabase: SupabaseClient<Database>,
  prepared: PreparedScanItem[],
): Promise<{ spreadAlerts: number; priceDropAlerts: number }> {
  if (prepared.length === 0) {
    return { spreadAlerts: 0, priceDropAlerts: 0 };
  }

  const snapshotRows = prepared.map((item) => item.snapshotRow);
  const spreadAlerts = prepared
    .map((item) => item.spreadAlertRow)
    .filter((row): row is NonNullable<typeof row> => row !== null);
  const priceDropAlerts = prepared
    .map((item) => item.priceDropAlertRow)
    .filter((row): row is NonNullable<typeof row> => row !== null);
  const allAlerts = [...spreadAlerts, ...priceDropAlerts];

  const [snapshotRes, historyRes, alertsRes] = await Promise.all([
    supabase.from("item_snapshots").upsert(snapshotRows, { onConflict: "url_name" }),
    supabase.from("item_snapshot_history").insert(snapshotRows),
    allAlerts.length > 0
      ? supabase
          .from("alerts")
          .upsert(allAlerts, { onConflict: "type,url_name,alert_day", ignoreDuplicates: true })
      : Promise.resolve({ error: null }),
  ]);

  if (snapshotRes.error) {
    throw new Error(`Failed to upsert batch snapshots: ${snapshotRes.error.message}`);
  }
  if (historyRes.error) {
    throw new Error(`Failed to append batch history: ${historyRes.error.message}`);
  }
  if (alertsRes.error) {
    throw new Error(`Failed to write batch alerts: ${alertsRes.error.message}`);
  }

  return {
    spreadAlerts: spreadAlerts.length,
    priceDropAlerts: priceDropAlerts.length,
  };
}

export async function scanItemsBatch(
  supabase: SupabaseClient<Database>,
  urlNames: string[],
  thresholds: ScanThresholds,
): Promise<{
  scanned: number;
  spreadAlerts: number;
  priceDropAlerts: number;
  errors: string[];
}> {
  const unique = [...new Set(urlNames)];
  if (unique.length === 0) {
    return { scanned: 0, spreadAlerts: 0, priceDropAlerts: 0, errors: [] };
  }

  const { data: existingRows, error: existingError } = await supabase
    .from("item_snapshots")
    .select("url_name, median_48h, volume_48h, scanned_at")
    .in("url_name", unique);
  if (existingError) {
    throw new Error(`Failed to pre-fetch snapshots for scan batch: ${existingError.message}`);
  }

  const existingByUrl = new Map<string, ExistingSnapshotMeta>(
    (existingRows ?? []).map((row) => [
      row.url_name,
      {
        median_48h: row.median_48h,
        volume_48h: row.volume_48h,
        scanned_at: row.scanned_at,
      },
    ]),
  );

  const prepared: PreparedScanItem[] = [];
  const errors: string[] = [];

  for (const urlName of unique) {
    try {
      const item = await fetchAndComputeItemScan(
        urlName,
        thresholds,
        existingByUrl.get(urlName) ?? null,
      );
      prepared.push(item);
    } catch (err) {
      errors.push(`${urlName}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const { spreadAlerts, priceDropAlerts } = await persistPreparedScans(supabase, prepared);
  return {
    scanned: prepared.length,
    spreadAlerts,
    priceDropAlerts,
    errors,
  };
}

export async function scanOneItem(
  supabase: SupabaseClient<Database>,
  urlName: string,
  thresholds: ScanThresholds,
): Promise<ScannedItemResult> {
  const { data: existingSnap } = await supabase
    .from("item_snapshots")
    .select("median_48h, volume_48h, scanned_at")
    .eq("url_name", urlName)
    .maybeSingle();

  const prepared = await fetchAndComputeItemScan(urlName, thresholds, existingSnap ?? null);
  const { spreadAlerts, priceDropAlerts } = await persistPreparedScans(supabase, [prepared]);

  return {
    urlName,
    spreadAlert: spreadAlerts > 0,
    priceDropAlert: priceDropAlerts > 0,
  };
}
