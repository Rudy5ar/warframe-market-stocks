import { HomeWorkbench } from "@/components/HomeWorkbench";
import { SyndicateBrowser } from "@/components/SyndicateBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getHomeBriefing } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const briefing = await getHomeBriefing();

  return (
    <div className="flex flex-col gap-8">
      {/* Primary Hero: Syndicate Standing Cash-Ins */}
      <section aria-label="Syndicate cash-ins" className="flex flex-col gap-5">
        <PageHeader
          title="Syndicate cash-ins"
          description="Pick your syndicates once to see the highest-plat liquid augments right now. Copy any mod name straight into your Orbiter terminal, or verify the top 12 live."
        />
        <SyndicateBrowser sections={briefing.syndicates} initialHidden={[]} compact />
      </section>

      {/* Secondary Desk: Baro Ducats, Unvaulted Relics, and Rank-Filtered Live Deals */}
      <HomeWorkbench
        ducatJunk={briefing.ducatJunk}
        ducatSell={briefing.ducatSell}
        relics={briefing.relics}
        liveDeals={briefing.liveDeals}
      />
    </div>
  );
}
