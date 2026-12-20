import { Package } from "lucide-react";

import { wfmThumbUrl } from "@/lib/format";

export function ItemThumb({
  thumb,
  size = 28,
}: {
  thumb: string | null | undefined;
  size?: number;
}) {
  const src = wfmThumbUrl(thumb ?? null);
  const dim = `${size}px`;

  if (!src) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded bg-void-inset text-platinum-faint/50"
        style={{ width: dim, height: dim }}
        aria-hidden
      >
        <Package size={Math.max(12, Math.round(size * 0.48))} strokeWidth={1.5} />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded bg-void-inset object-contain p-0.5"
      style={{ width: dim, height: dim }}
    />
  );
}
