import "server-only";

import { unstable_cache } from "next/cache";

import { createServiceClient } from "@/lib/supabase/server";

export const CATALOG_ITEMS_TAG = "catalog-items";
const ITEMS_PAGE_SIZE = 1000;

export interface CachedCatalogItem {
  id: string;
  url_name: string;
  item_name: string;
  thumb: string | null;
  tags: string[];
}

async function fetchAllCatalogItems(): Promise<CachedCatalogItem[]> {
  const supabase = createServiceClient();
  const items: CachedCatalogItem[] = [];
  let offset = 0;

  for (;;) {
    const { data, error } = await supabase
      .from("items")
      .select("id, url_name, item_name, thumb, tags")
      .order("url_name", { ascending: true })
      .range(offset, offset + ITEMS_PAGE_SIZE - 1);

    if (error) {
      throw new Error(`fetchAllCatalogItems: ${error.message}`);
    }

    for (const row of data ?? []) {
      items.push({
        id: row.id,
        url_name: row.url_name,
        item_name: row.item_name,
        thumb: row.thumb,
        tags: row.tags ?? [],
      });
    }

    if (!data || data.length < ITEMS_PAGE_SIZE) break;
    offset += ITEMS_PAGE_SIZE;
  }

  return items;
}

export const getCachedCatalogItems = unstable_cache(
  fetchAllCatalogItems,
  ["catalog-items-v1"],
  {
    revalidate: 3600,
    tags: [CATALOG_ITEMS_TAG],
  },
);
