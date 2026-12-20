import "server-only";

import { getDucatBoardSplit } from "./ducatBoard";
import { getLiveRecentDeals, getSyndicateAugments } from "./queries";
import { getRelicBoard } from "./relicBoard";
import type { DealRow, DucatBoardRow, RelicBoardRow, SyndicateSection } from "./types";

export interface HomeListMod {
  urlName: string;
  itemName: string;
  thumb: string | null;
  lowestSell: number | null;
}

export interface HomeBriefing {
  liveDeals: DealRow[];
  syndicates: SyndicateSection[];
  ducatJunk: DucatBoardRow[];
  ducatSell: DucatBoardRow[];
  relics: RelicBoardRow[];
}

export async function getHomeBriefing(): Promise<HomeBriefing> {
  const [syndicates, ducatSplit, relics, liveDeals] = await Promise.all([
    getSyndicateAugments(),
    getDucatBoardSplit(6),
    getRelicBoard({ vaulted: "unvaulted", sort: "radiant", limit: 8 }),
    getLiveRecentDeals(8, 5),
  ]);

  return {
    syndicates,
    ducatJunk: ducatSplit.junk,
    ducatSell: ducatSplit.sell,
    relics,
    liveDeals,
  };
}
