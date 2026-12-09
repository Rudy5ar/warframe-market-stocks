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
      className="desk-interactive font-display inline-flex min-h-8 items-center gap-1 border border-transparent px-2 py-1 text-xs font-bold tracking-wider text-platinum-dim uppercase hover:border-line-strong hover:bg-void-panel hover:text-cyan"
    >
      {label ? <span>{label}</span> : null}
      <ExternalLink size={13} strokeWidth={1.75} aria-hidden />
    </a>
  );
}
