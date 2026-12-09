export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div className="flex flex-col gap-2">
          <div className="desk-skeleton h-8 w-56 rounded bg-void-raised" />
          <div className="desk-skeleton h-4 w-80 max-w-full rounded bg-void-raised" />
        </div>
        <div className="desk-skeleton h-12 w-64 rounded-lg bg-void-raised" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="desk-skeleton h-56 rounded-lg border border-line bg-void-raised" />
        <div className="flex flex-col gap-4">
          <div className="desk-skeleton h-26 rounded-lg border border-line bg-void-raised" />
          <div className="desk-skeleton h-26 rounded-lg border border-line bg-void-raised" />
        </div>
      </div>

      <div className="desk-skeleton h-72 rounded-lg border border-line bg-void-raised" />
    </div>
  );
}
