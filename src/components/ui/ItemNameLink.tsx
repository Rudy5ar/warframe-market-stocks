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
    <div className="flex min-w-0 items-center gap-2.5">
      <ItemPreviewThumb urlName={urlName} itemName={name} thumb={thumb} size={26} />
      <Link
        href={`/items/${urlName}`}
        prefetch={false}
        className="desk-interactive flex min-w-0 flex-col text-platinum hover:text-cyan"
      >
        <span className="truncate font-medium">{name}</span>
        {orphan ? (
          <span className="text-xs font-medium text-amber">Pending sync</span>
        ) : null}
      </Link>
    </div>
  );
}
