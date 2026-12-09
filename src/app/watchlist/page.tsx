import { AddWatchlistForm } from "@/components/WatchlistForms";
import { WatchlistTable } from "@/components/WatchlistTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { SignInHint } from "@/components/ui/SignInHint";
import { MAX_WATCHLIST_PINS } from "@/lib/config/limits";
import { getWatchlist } from "@/lib/dashboard";
import { getAuthUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Watchlist",
};

export default async function WatchlistPage() {
  const user = await getAuthUser();
  const rows = user ? await getWatchlist() : [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Watchlist"
        description={`Pinned items are scanned first each cycle, ahead of the catalog rotation. Up to ${MAX_WATCHLIST_PINS} pins per account.`}
        actions={
          user ? (
            <div className="rounded border border-line bg-void-raised px-4 py-2 text-xs text-platinum-faint">
              <span className="label-1">Pins</span>
              <span className="font-mono-num ml-2 font-semibold text-cyan">
                {rows.length} / {MAX_WATCHLIST_PINS}
              </span>
            </div>
          ) : undefined
        }
      />
      {user ? (
        <>
          <div className="rounded-md border border-line bg-void-raised p-4">
            <AddWatchlistForm />
          </div>
          <WatchlistTable rows={rows} />
        </>
      ) : (
        <SignInHint next="/watchlist">to keep a private watchlist.</SignInHint>
      )}
    </div>
  );
}
