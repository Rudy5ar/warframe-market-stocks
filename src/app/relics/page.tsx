import { CatalogSyncButton } from "@/components/CatalogSyncButton";
import { RelicsTable } from "@/components/RelicsTable";
import { FilterChip } from "@/components/ui/FilterChip";
import { PageHeader } from "@/components/ui/PageHeader";
import { isAdminUser } from "@/lib/auth/policy";
import { getAllRelicPartUrlNames, getRelicBoard } from "@/lib/dashboard";
import { RELIC_ERAS } from "@/lib/dashboard/relics";
import { getAuthUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Relics",
};

function filterHref(params: {
  era?: string;
  vaulted?: string;
  sort?: string;
}): string {
  const sp = new URLSearchParams();
  if (params.era && params.era !== "all") sp.set("era", params.era);
  if (params.vaulted && params.vaulted !== "all") sp.set("vaulted", params.vaulted);
  if (params.sort && params.sort !== "radiant") sp.set("sort", params.sort);
  const q = sp.toString();
  return q ? `/relics?${q}` : "/relics";
}

export default async function RelicsPage({
  searchParams,
}: {
  searchParams: Promise<{ era?: string; vaulted?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const era = params.era ?? "all";
  const vaulted =
    params.vaulted === "vaulted" || params.vaulted === "unvaulted" ? params.vaulted : "all";
  const sort = params.sort === "intact" ? "intact" : "radiant";

  const [rows, user] = await Promise.all([
    getRelicBoard({
      era: era === "all" ? null : era,
      vaulted,
      sort,
      limit: 80,
    }),
    getAuthUser(),
  ]);
  const canSync = isAdminUser(user);

  const allParts = getAllRelicPartUrlNames();
  const syncUrls = allParts.slice(0, 120);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Relic value"
        description="Expected platinum from Intact and Radiant openings using current lowest sells. Run the highest-EV relics."
        actions={canSync ? <CatalogSyncButton label="parts" urlNames={syncUrls} /> : undefined}
      />

      <div className="flex flex-col gap-3 rounded-lg border border-line bg-void-raised p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label-1 w-12">Era</span>
          <FilterChip href={filterHref({ era: "all", vaulted, sort })} active={era === "all"}>
            All
          </FilterChip>
          {RELIC_ERAS.map((e) => (
            <FilterChip key={e} href={filterHref({ era: e, vaulted, sort })} active={era === e}>
              {e}
            </FilterChip>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label-1 w-12">Vault</span>
            {(
              [
                ["all", "All"],
                ["unvaulted", "Available"],
                ["vaulted", "Vaulted"],
              ] as const
            ).map(([value, label]) => (
              <FilterChip
                key={value}
                href={filterHref({ era, vaulted: value, sort })}
                active={vaulted === value}
              >
                {label}
              </FilterChip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="label-1">Sort</span>
            <FilterChip
              href={filterHref({ era, vaulted, sort: "radiant" })}
              active={sort === "radiant"}
            >
              Radiant EV
            </FilterChip>
            <FilterChip
              href={filterHref({ era, vaulted, sort: "intact" })}
              active={sort === "intact"}
            >
              Intact EV
            </FilterChip>
          </div>
        </div>
      </div>

      <RelicsTable rows={rows} />
    </div>
  );
}
