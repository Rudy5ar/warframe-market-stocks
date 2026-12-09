import Link from "next/link";

import { ItemPreviewThumb } from "@/components/ui/ItemPreviewThumb";

export function ItemNameLink({
  urlName,
  name,
  thumb,
  orphan,
}: {
  urlName: string;
  name: string;
  thumb?: string | null;
  orphan?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ItemPreviewThumb urlName={urlName} itemName={name} thumb={thumb} size={34} />
      <Link
        href={`/items/${urlName}`}
        className="desk-interactive flex min-w-0 flex-col text-platinum hover:text-cyan"
      >
        <span className="truncate font-medium">{name}</span>
        {orphan ? (
          <span className="font-display text-xs font-bold tracking-wider text-amber uppercase">
            pending sync
          </span>
        ) : null}
      </Link>
    </div>
  );
}
