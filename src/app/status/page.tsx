import { ScanStatusBadge } from "@/components/ScanStatusBadge";
import { getProfileConfig } from "@/lib/config/profile";
import { getScanStatus } from "@/lib/dashboard";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Status",
};

export default async function StatusPage() {
  const status = await getScanStatus();
  const profile = getProfileConfig();
  const progressPct = status.totalItems > 0 ? (status.offset / status.totalItems) * 100 : 0;

  const rows: Array<{ label: string; value: string }> = [
    { label: "Environment profile", value: profile.env },
    { label: "Public signups", value: profile.allowPublicSignups ? "Open" : "Closed" },
    { label: "Cursor offset", value: `${status.offset} / ${status.totalItems}` },
    { label: "Last run timestamp", value: formatDateTime(status.lastRunAt) },
    { label: "Items in catalog", value: status.totalItems.toLocaleString("en-US") },
    { label: "Items with a snapshot", value: status.scannedItems.toLocaleString("en-US") },
    ...(status.watchlistCount !== null
      ? [{ label: "Your watchlist pins", value: String(status.watchlistCount) }]
      : []),
    { label: "Alerts today (UTC)", value: String(status.alertsToday) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 border-b border-line pb-6 lg:flex-row lg:items-end">
        <div className="max-w-xl">
          <h1 className="heading-1">Scan status</h1>
          <p className="body-1 mt-2">
            Sharded Warframe.market PC catalog snapshots, cursor rotation, and daily alert counts.
          </p>
        </div>

        <div className="grid grid-cols-2 divide-y divide-line overflow-hidden rounded-md border border-line bg-void-raised sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-3">
            <div className="label-1">State</div>
            <div className="mt-1.5">
              <ScanStatusBadge status={status.status} />
            </div>
          </div>
          <div className="px-4 py-3">
            <div className="label-1">Last run</div>
            <div className="font-mono-num mt-1.5 text-base font-semibold text-platinum">
              {formatRelativeTime(status.lastRunAt)}
            </div>
          </div>
          <div className="px-4 py-3">
            <div className="label-1">Snapshotted</div>
            <div className="font-mono-num mt-1.5 text-base font-semibold text-cyan">
              {status.scannedItems.toLocaleString("en-US")}
            </div>
          </div>
          <div className="px-4 py-3">
            <div className="label-1">Alerts today</div>
            <div className="font-mono-num mt-1.5 text-base font-semibold text-teal">
              {status.alertsToday}
            </div>
          </div>
        </div>
      </section>

      <div className="rounded-md border border-line bg-void-raised px-5 py-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="label-1">Current cycle progress</span>
          <span className="font-mono-num font-semibold text-cyan">{progressPct.toFixed(0)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full border border-line bg-void-inset">
          <div
            className="h-full rounded-full bg-cyan"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-line bg-void-raised">
        <table className="w-full border-collapse text-sm">
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line/80 last:border-b-0">
                <td className="px-4 py-3 text-platinum-dim">{row.label}</td>
                <td className="font-mono-num px-4 py-3 text-right font-medium text-platinum">
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
