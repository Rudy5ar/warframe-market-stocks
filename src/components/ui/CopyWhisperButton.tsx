"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyWhisperButton({
  whisper,
  compact = false,
  prominent = false,
  fullWidth = false,
}: {
  whisper: string;
  compact?: boolean;
  prominent?: boolean;
  fullWidth?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(whisper);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in insecure context.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={whisper}
      className={`desk-interactive inline-flex items-center justify-center gap-1.5 rounded border text-xs font-semibold ${
        fullWidth ? "w-full" : ""
      } ${compact ? "min-h-8 px-2.5 py-1" : "min-h-9 px-3.5 py-1.5"} ${
        copied
          ? "border-teal/50 bg-teal/15 text-teal"
          : prominent
            ? "border-cyan bg-cyan text-void hover:bg-cyan-bright"
            : "border-line-strong bg-void-panel text-platinum hover:border-cyan hover:text-cyan"
      }`}
    >
      {copied ? (
        <Check size={13} strokeWidth={1.75} aria-hidden />
      ) : (
        <Copy size={13} strokeWidth={1.75} aria-hidden />
      )}
      <span>{copied ? "Copied /w" : "Copy /w"}</span>
    </button>
  );
}
