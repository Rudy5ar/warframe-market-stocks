export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex flex-col gap-2">
          <div className="desk-skeleton h-8 w-56 rounded bg-void-raised" />
          <div className="desk-skeleton h-4 w-96 max-w-full rounded bg-void-raised" />
        </div>
        <div className="desk-skeleton h-10 w-64 rounded-md bg-void-raised" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
        <div className="flex flex-col gap-3">
          <div className="desk-skeleton h-48 rounded-md border border-line bg-void-raised" />
          <div className="desk-skeleton h-44 rounded-md border border-line bg-void-raised" />
        </div>
        <div className="desk-skeleton h-96 rounded-md border border-line bg-void-raised" />
      </div>
    </div>
  );
}
