"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Maximize2, X } from "lucide-react";

import { DucatValue } from "@/components/ui/PlatValue";
import { wfmItemUrl, wfmThumbUrl } from "@/lib/format";

interface ItemPreviewData {
  name: string;
  description: string | null;
  wikiLink: string | null;
  ducats: number | null;
  maxRank: number | null;
  tags: string[];
  imageUrl: string | null;
}

const previewCache = new Map<string, ItemPreviewData>();

export function ItemPreviewThumb({
  urlName,
  itemName,
  thumb,
  size = 34,
}: {
  urlName: string;
  itemName: string;
  thumb: string | null | undefined;
  size?: number;
}) {
  const thumbSrc = wfmThumbUrl(thumb ?? null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<ItemPreviewData | null>(
    () => previewCache.get(urlName) ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [imgFallback, setImgFallback] = useState(false);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || previewCache.has(urlName)) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/item-preview/${encodeURIComponent(urlName)}`)
      .then((res) => (res.ok ? (res.json() as Promise<ItemPreviewData>) : null))
      .then((data) => {
        if (cancelled || !data) return;
        previewCache.set(urlName, data);
        setPreview(data);
        setImgFallback(false);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, urlName]);

  const dim = `${size}px`;
  const displaySrc = !imgFallback && preview?.imageUrl ? preview.imageUrl : thumbSrc;

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        title={`Inspect ${itemName} card`}
        aria-label={`Inspect ${itemName} image and details`}
        className="wf-frame desk-interactive group shrink-0 overflow-hidden rounded border border-line bg-void-inset hover:border-cyan/70 focus-visible:border-cyan"
        style={{ width: dim, height: dim }}
      >
        {thumbSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbSrc}
            alt=""
            width={size}
            height={size}
            className="h-full w-full object-contain p-1"
          />
        ) : (
          <span className="block h-full w-full bg-void-inset" aria-hidden />
        )}
        <span
          aria-hidden
          className="desk-interactive pointer-events-none absolute inset-0 flex items-center justify-center bg-void/75 opacity-0 group-hover:opacity-100"
        >
          <Maximize2 size={12} strokeWidth={1.75} className="text-cyan" />
        </span>
      </button>

      {open ? (
        <dialog
          ref={dialogRef}
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === dialogRef.current) setOpen(false);
          }}
          className="m-auto w-[min(92vw,420px)] overflow-hidden rounded-md border border-line-strong bg-void-raised p-0 text-platinum shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line bg-void-inset px-5 py-4">
            <div className="min-w-0">
              <h2 className="heading-2 truncate">{preview?.name ?? itemName}</h2>
              {preview?.tags && preview.tags.length > 0 ? (
                <p className="caption-1 mt-1 truncate">
                  {preview.tags
                    .slice(0, 4)
                    .map((t) => t.replace(/_/g, " "))
                    .join(" · ")}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close preview"
              className="desk-interactive inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-line-strong text-platinum-dim hover:border-cyan/70 hover:text-cyan"
            >
              <X size={16} strokeWidth={1.75} aria-hidden />
            </button>
          </div>

          <div className="flex flex-col items-center gap-4 px-5 py-5">
            <div className="wf-frame flex min-h-[220px] w-full items-center justify-center rounded-md border border-line bg-void-inset p-4">
              {displaySrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={displaySrc}
                  alt={itemName}
                  onError={() => setImgFallback(true)}
                  className="max-h-[300px] w-auto object-contain"
                />
              ) : (
                <span className="caption-1">No image available</span>
              )}
            </div>

            {loading ? (
              <div className="flex w-full flex-col gap-2">
                <div className="desk-skeleton h-4 w-3/4 rounded bg-void-panel" />
                <div className="desk-skeleton h-4 w-1/2 rounded bg-void-panel" />
              </div>
            ) : preview?.description ? (
              <p className="body-1 w-full rounded border border-line bg-void-panel px-4 py-3">
                {preview.description}
              </p>
            ) : null}

            {preview?.ducats || preview?.maxRank ? (
              <div className="flex w-full flex-wrap gap-2 text-xs">
                {preview.ducats ? (
                  <span className="inline-flex items-center rounded border border-gold/45 bg-gold/12 px-2.5 py-1 font-semibold text-gold">
                    <DucatValue value={preview.ducats} />
                  </span>
                ) : null}
                {preview.maxRank ? (
                  <span className="font-mono-num rounded border border-line bg-void-panel px-2.5 py-1 text-platinum-dim">
                    Max rank {preview.maxRank}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-void-inset px-5 py-3 text-xs">
            <Link
              href={`/items/${urlName}`}
              onClick={() => setOpen(false)}
              className="desk-interactive inline-flex min-h-9 items-center rounded bg-cyan px-3.5 font-semibold text-void hover:bg-cyan-bright"
            >
              Price history &amp; sellers
            </Link>
            <div className="flex items-center gap-2">
              {preview?.wikiLink ? (
                <a
                  href={preview.wikiLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="desk-interactive inline-flex min-h-9 items-center gap-1 rounded border border-line-strong px-2.5 text-platinum-dim hover:border-cyan/70 hover:text-cyan"
                >
                  <BookOpen size={13} strokeWidth={1.75} aria-hidden />
                  Wiki
                </a>
              ) : null}
              <a
                href={wfmItemUrl(urlName)}
                target="_blank"
                rel="noopener noreferrer"
                className="desk-interactive inline-flex min-h-9 items-center gap-1 rounded border border-line-strong px-2.5 text-platinum-dim hover:border-cyan/70 hover:text-cyan"
              >
                WFM
                <ExternalLink size={13} strokeWidth={1.75} aria-hidden />
              </a>
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
