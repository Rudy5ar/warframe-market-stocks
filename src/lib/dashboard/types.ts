import type { AlertType, ScanStatus } from "@/lib/supabase/database.types";
import type { ModRarity, ModRecommendation } from "@/lib/market";

export interface CatalogHit {
  urlName: string;
  itemName: string;
  thumb: string | null;
}

export interface OpportunityRow {
  urlName: string;
  itemName: string;
  thumb: string | null;
  lowestSell: number | null;
  highestBuy: number | null;
  spread: number | null;
  roiPct: number | null;
  volume48h: number | null;
  scannedAt: string;
}

export interface AlertRow {
  id: number;
  type: AlertType;
  urlName: string;
  itemName: string;
  thumb: string | null;
  payload: Record<string, number | null>;
  alertDay: string;
  createdAt: string;
}

export interface WatchlistRow {
  urlName: string;
  itemName: string | null;
  thumb: string | null;
  pinnedAt: string;
  isOrphan: boolean;
  lowestSell: number | null;
  spread: number | null;
  roiPct: number | null;
  scannedAt: string | null;
}

export interface ModStashRow {
  urlName: string;
  itemName: string | null;
  thumb: string | null;
  quantity: number;
  pinnedAt: string;
  isOrphan: boolean;
  lowestSell: number | null;
  volume48h: number | null;
  scannedAt: string | null;
  rarity: ModRarity | null;
  endo: number | null;
  recommendation: ModRecommendation;
}

export interface MarketableModRow {
  urlName: string;
  itemName: string;
  thumb: string | null;
  lowestSell: number | null;
  volume48h: number | null;
  scannedAt: string | null;
  rarity: ModRarity | null;
  endo: number | null;
  recommendation: ModRecommendation;
}

export interface ScanStatusSummary {
  status: ScanStatus;
  offset: number;
  lastRunAt: string | null;
  totalItems: number;
  scannedItems: number;
  watchlistCount: number | null;
  alertsToday: number;
}

export interface HistoryPoint {
  scannedAt: string;
  lowestSell: number | null;
  highestBuy: number | null;
  spread: number | null;
  roiPct: number | null;
  median48h: number | null;
  volume48h: number | null;
}

export interface SyndicateAugmentRow {
  urlName: string;
  itemName: string;
  compat: string | null;
  thumb: string | null;
  lowestSell: number | null;
  highestBuy: number | null;
  median48h: number | null;
  volume48h: number | null;
  spread: number | null;
  roiPct: number | null;
  scannedAt: string | null;
}

export interface SyndicateSection {
  syndicate: string;
  mods: SyndicateAugmentRow[];
  unscanned: boolean;
}

export interface ItemDetail {
  urlName: string;
  itemName: string;
  thumb: string | null;
  exists: boolean;
  isWatchlisted: boolean;
  lowestSell: number | null;
  highestBuy: number | null;
  spread: number | null;
  roiPct: number | null;
  median48h: number | null;
  volume48h: number | null;
  scannedAt: string | null;
  history: HistoryPoint[];
  alerts: AlertRow[];
}

export type DealMode = "live" | "cheap" | "spike" | "spread";

export interface DealRow {
  urlName: string;
  itemName: string;
  thumb: string | null;
  lowestSell: number;
  median48h: number | null;
  diffPlat: number | null;
  diffPct: number | null;
  spread: number | null;
  roiPct: number | null;
  volume48h: number;
  scannedAt: string;
  call: "grab" | "spike" | "flip";
  sparkline?: number[];
  isLive?: boolean;
  sellerName?: string | null;
  rank?: number | null;
  whisper?: string | null;
}

export type DucatSort = "ducats_per_plat" | "sell_plat" | "highest_plat";

export interface DucatBoardRow {
  urlName: string;
  itemName: string;
  thumb: string | null;
  ducats: number;
  lowestSell: number | null;
  volume48h: number | null;
  scannedAt: string | null;
  platPerDucat: number | null;
  ducatsPerPlat: number | null;
  recommendation: "sell" | "borderline" | "junk" | "unknown";
}

export interface RelicBoardRow {
  name: string;
  era: string;
  code: string;
  vaulted: boolean;
  intactEv: number | null;
  radiantEv: number | null;
  pricedDrops: number;
  totalDrops: number;
}
