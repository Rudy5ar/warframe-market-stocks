export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex flex-col gap-2">
          <div className="desk-skeleton h-8 w-64 bg-void-raised" />
          <div className="desk-skeleton h-4 w-96 max-w-full bg-void-raised" />
        </div>
        <div className="desk-skeleton h-10 w-64 bg-void-raised" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <div className="flex flex-col gap-4">
          <div className="desk-skeleton h-48 border border-line bg-void-raised" />
          <div className="desk-skeleton h-44 border border-line bg-void-raised" />
        </div>
        <div className="desk-skeleton h-96 border border-line bg-void-raised" />
      </div>
    </div>
  );
}
