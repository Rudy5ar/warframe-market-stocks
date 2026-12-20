import { HomeWorkbench } from "@/components/HomeWorkbench";
import { SyndicateBrowser } from "@/components/SyndicateBrowser";
import { getHomeBriefing } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const briefing = await getHomeBriefing();

  return (
    <div className="flex flex-col gap-7">
      <section aria-label="Syndicate cash-ins" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="heading-1">Syndicates</h1>
          <span className="caption-1">25k standing cash-ins · PC</span>
        </div>
        <SyndicateBrowser sections={briefing.syndicates} initialHidden={[]} compact />
      </section>

      <HomeWorkbench
        ducatJunk={briefing.ducatJunk}
        ducatSell={briefing.ducatSell}
        relics={briefing.relics}
        liveDeals={briefing.liveDeals}
      />
    </div>
  );
}
