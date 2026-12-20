import { ExternalLink } from "lucide-react";

import { wfmItemUrl } from "@/lib/format";

export function WfmLink({
  urlName,
  itemName,
  label,
}: {
  urlName: string;
  itemName: string;
  label?: string;
}) {
  return (
    <a
      href={wfmItemUrl(urlName)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${itemName} on warframe.market`}
      title="Open on warframe.market"
      className="desk-interactive inline-flex h-7 items-center gap-1 rounded px-1.5 text-xs font-medium text-platinum-faint hover:bg-void-panel hover:text-platinum"
    >
      {label ? <span>{label}</span> : null}
      <ExternalLink size={13} strokeWidth={1.75} aria-hidden />
    </a>
  );
}
