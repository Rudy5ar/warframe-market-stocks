"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Plus, Star, X } from "lucide-react";

import { CatalogPicker } from "@/components/CatalogPicker";
import { addWatchlistItem, removeWatchlistItem } from "@/lib/dashboard/actions";

function AddSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="desk-interactive inline-flex h-10 items-center gap-1.5 rounded bg-cyan px-4 text-xs font-semibold text-void hover:bg-cyan-bright disabled:opacity-50"
    >
      <Plus size={14} strokeWidth={1.75} aria-hidden />
      {pending ? "Pinning…" : "Pin item"}
    </button>
  );
}

export function AddWatchlistForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <form
        ref={formRef}
        action={async (formData) => {
          setError(null);
          const result = await addWatchlistItem(formData);
          if (result.error) {
            setError(result.error);
            return;
          }
          formRef.current?.reset();
          setPickerKey((key) => key + 1);
        }}
        className="flex flex-wrap gap-2"
      >
        <CatalogPicker
          key={pickerKey}
          placeholder="Search or paste a name, e.g. Saryn Prime Set"
        />
        <AddSubmitButton />
      </form>
      {error ? <p className="text-sm text-red">{error}</p> : null}
    </div>
  );
}

function RemoveSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label="Remove from watchlist"
      className="desk-interactive inline-flex h-8 w-8 items-center justify-center rounded bg-void-inset text-platinum-faint hover:bg-red/15 hover:text-red disabled:opacity-50"
    >
      <X size={14} strokeWidth={1.75} aria-hidden />
    </button>
  );
}

export function RemoveWatchlistButton({ urlName }: { urlName: string }) {
  return (
    <form action={removeWatchlistItem}>
      <input type="hidden" name="urlName" value={urlName} />
      <RemoveSubmitButton />
    </form>
  );
}

function ToggleSubmitButton({ isWatchlisted }: { isWatchlisted: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`desk-interactive inline-flex min-h-10 items-center gap-1.5 rounded px-4 text-xs font-semibold disabled:opacity-50 ${
        isWatchlisted
          ? "bg-cyan text-void hover:bg-cyan-bright"
          : "bg-void-raised text-platinum-dim hover:bg-void-panel hover:text-cyan"
      }`}
    >
      <Star
        size={14}
        strokeWidth={1.75}
        fill={isWatchlisted ? "currentColor" : "none"}
        aria-hidden
      />
      {pending ? "Saving…" : isWatchlisted ? "Pinned" : "Pin item"}
    </button>
  );
}

export function WatchlistToggleButton({
  urlName,
  isWatchlisted,
  onToggled,
}: {
  urlName: string;
  isWatchlisted: boolean;
  onToggled?: (next: boolean) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <form
        action={async (formData) => {
          setError(null);
          if (isWatchlisted) {
            await removeWatchlistItem(formData);
            onToggled?.(false);
            return;
          }
          const result = await addWatchlistItem(formData);
          if (result.error) {
            setError(result.error);
            return;
          }
          onToggled?.(true);
        }}
      >
        <input type="hidden" name="urlName" value={urlName} />
        <ToggleSubmitButton isWatchlisted={isWatchlisted} />
      </form>
      {error ? <p className="text-xs text-red">{error}</p> : null}
    </div>
  );
}
