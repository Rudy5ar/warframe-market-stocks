import { AddModStashForm, BulkAddModStashForm } from "@/components/ModStashForms";
import { DiscoveryTable, StashTable } from "@/components/ModsTables";
import { PageHeader } from "@/components/ui/PageHeader";
import { SignInHint } from "@/components/ui/SignInHint";
import { MAX_MOD_STASH_ITEMS } from "@/lib/config/limits";
import { getMarketableMods, getModStash } from "@/lib/dashboard";
import { DEFAULT_MIN_MOD_SELL_PLAT } from "@/lib/market";
import { getAuthUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mods",
};

export default async function ModsPage() {
  const user = await getAuthUser();
  const [stash, marketable] = await Promise.all([
    user ? getModStash() : Promise.resolve([]),
    getMarketableMods(50),
  ]);
  const minSell = Number.parseFloat(process.env.MIN_MOD_SELL_PLAT ?? "") || DEFAULT_MIN_MOD_SELL_PLAT;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Don't dissolve"
        description={`Track excess mods and see which are worth listing instead of dissolving for endo. List if sell is at least ${minSell}p.`}
      />

      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="heading-2">Your stash</h2>
          {user ? (
            <span className="font-mono-num caption-1">
              {stash.length} / {MAX_MOD_STASH_ITEMS} mods
            </span>
          ) : null}
        </div>
        {user ? (
          <>
            <div className="flex flex-col gap-4 rounded border border-line/70 bg-void-raised p-4">
              <AddModStashForm />
              <div className="border-t border-line/40 pt-4">
                <BulkAddModStashForm />
              </div>
            </div>
            <StashTable rows={stash} />
          </>
        ) : (
          <SignInHint next="/mods">to keep a private mod stash.</SignInHint>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="max-w-2xl">
          <h2 className="heading-2">Casual fodder (top by sell)</h2>
          <p className="body-1 mt-1">
            Vault, nightmare, loot, and bounty-set rares you usually dissolve, ranked by current
            sell so the ones worth listing float up. Augments stay on Syndicates.
          </p>
        </div>
        <DiscoveryTable rows={marketable} />
      </section>
    </div>
  );
}
