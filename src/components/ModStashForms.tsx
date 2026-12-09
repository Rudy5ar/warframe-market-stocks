"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Plus, X } from "lucide-react";

import { CatalogPicker } from "@/components/CatalogPicker";
import { addModStashItem, bulkAddModStash, removeModStashItem } from "@/lib/dashboard/actions";

function AddSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="desk-interactive font-display inline-flex h-10 items-center gap-1.5 bg-cyan px-4 text-xs font-bold tracking-wider text-void uppercase wf-chamfer-sm hover:bg-cyan-bright disabled:opacity-50"
    >
      <Plus size={14} strokeWidth={1.75} aria-hidden />
      {pending ? "Adding…" : "Add mod"}
    </button>
  );
}

export function AddModStashForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <form
        ref={formRef}
        action={async (formData) => {
          setError(null);
          const result = await addModStashItem(formData);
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
          placeholder="Search or paste a mod, e.g. Transient Fortitude"
        />
        <input
          name="quantity"
          type="number"
          min={1}
          defaultValue={1}
          className="desk-interactive font-mono-num h-10 w-20 border border-line-strong bg-void-inset px-3 text-sm text-platinum hover:border-cyan/60 focus:border-cyan"
          aria-label="Quantity"
        />
        <AddSubmitButton />
      </form>
      {error ? <p className="text-sm text-red">{error}</p> : null}
    </div>
  );
}

export function BulkAddModStashForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        setError(null);
        const result = await bulkAddModStash(formData);
        if (result.error) {
          setError(result.error);
          return;
        }
        formRef.current?.reset();
      }}
      className="flex flex-col gap-3"
    >
      <textarea
        name="bulk"
        rows={3}
        placeholder={"Paste names, one per line or comma-separated\ntransient_fortitude\nblind_rage"}
        className="desk-interactive w-full border border-line-strong bg-void-inset px-3 py-2 text-sm text-platinum placeholder:text-platinum-faint hover:border-cyan/60 focus:border-cyan"
      />
      {error ? <p className="text-sm text-red">{error}</p> : null}
      <button
        type="submit"
        className="desk-interactive font-display inline-flex h-9 self-start items-center border border-line-strong bg-void-panel px-4 text-xs font-bold tracking-wider text-platinum uppercase wf-chamfer-sm hover:border-cyan hover:text-cyan"
      >
        Bulk add
      </button>
    </form>
  );
}

function RemoveSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label="Remove from stash"
      className="desk-interactive inline-flex h-8 w-8 items-center justify-center border border-line-strong text-platinum-faint hover:border-red hover:text-red disabled:opacity-50"
    >
      <X size={14} strokeWidth={1.75} aria-hidden />
    </button>
  );
}

export function RemoveModStashButton({ urlName }: { urlName: string }) {
  return (
    <form action={removeModStashItem}>
      <input type="hidden" name="urlName" value={urlName} />
      <RemoveSubmitButton />
    </form>
  );
}
