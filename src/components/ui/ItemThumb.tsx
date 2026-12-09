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
        className="wf-frame shrink-0 rounded border border-line bg-void-inset"
        style={{ width: dim, height: dim }}
        aria-hidden
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className="wf-frame shrink-0 rounded border border-line bg-void-inset object-contain p-0.5"
      style={{ width: dim, height: dim }}
    />
  );
}
