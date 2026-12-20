import type { WfmItemStatistics } from "@/lib/wfm";

export const PRICE_DROP_RATIO = 0.85;

export const DEFAULT_MIN_SNIPE_VOLUME = 5;

export function filterBaseRankStatEntries(
  entries: WfmItemStatistics["statistics_closed"]["48hours"],
) {
  const active = entries.filter((entry) => entry.volume > 0);
  const hasRankDimension = active.some((entry) => typeof entry.mod_rank === "number");
  if (!hasRankDimension) return active;

  // Prefer Rank-0 stats so max-rank trades (e.g. R10 Primed mods, R5 Arcanes) never inflate unranked medians.
  const rankZero = active.filter((entry) => entry.mod_rank === 0);
  return rankZero.length > 0 ? rankZero : active;
}

export function computeMedian48h(statistics: WfmItemStatistics): number | null {
  const activePoints = filterBaseRankStatEntries(statistics.statistics_closed["48hours"]);

  if (activePoints.length === 0) {
    return null;
  }

  const medians = activePoints.map((entry) => entry.median).sort((a, b) => a - b);
  const mid = Math.floor(medians.length / 2);

  return medians.length % 2 === 0
    ? (medians[mid - 1] + medians[mid]) / 2
    : medians[mid];
}

export function computeVolume48h(statistics: WfmItemStatistics): number {
  const activePoints = filterBaseRankStatEntries(statistics.statistics_closed["48hours"]);
  return activePoints.reduce((sum, entry) => sum + entry.volume, 0);
}

export interface PriceDropOptions {
  factor?: number;
  minVolume?: number;
  volume?: number | null;
}

export function isPriceDrop(
  lowestSell: number | null,
  median48h: number | null,
  options: PriceDropOptions = {},
): boolean {
  if (lowestSell === null || median48h === null) {
    return false;
  }

  const factor = options.factor ?? PRICE_DROP_RATIO;
  if (lowestSell >= median48h * factor) {
    return false;
  }

  const minVolume = options.minVolume ?? DEFAULT_MIN_SNIPE_VOLUME;
  if (minVolume > 0) {
    const volume = options.volume ?? null;
    if (volume === null || volume < minVolume) {
      return false;
    }
  }

  return true;
}
