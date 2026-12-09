const GOOD_BUY = new Set(["grab", "cheap", "junk"]);
const GOOD_SELL = new Set(["sell", "list", "spike"]);
const WARN = new Set(["borderline", "dissolve"]);

const LABELS: Record<string, string> = {
  grab: "Grab cheap",
  cheap: "Cheap",
  sell: "Sell plat",
  spike: "Sell high",
  list: "List",
  dissolve: "Dissolve",
  junk: "Baro junk",
  borderline: "Your call",
};

export function RecBadge({ recommendation }: { recommendation: string | null | undefined }) {
  if (!recommendation || recommendation === "unknown") {
    return (
      <span className="inline-block border border-line px-2 py-0.5 text-xs text-platinum-faint">
        —
      </span>
    );
  }

  const key = recommendation.toLowerCase();
  const label = LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
  const tone = GOOD_BUY.has(key)
    ? "border-teal/50 bg-teal/12 text-teal"
    : GOOD_SELL.has(key)
      ? "border-gold/50 bg-gold/12 text-gold"
      : WARN.has(key)
        ? "border-red/50 bg-red/12 text-red"
        : "border-line-strong bg-void-panel text-platinum-dim";

  return (
    <span
      className={`font-display inline-block border px-2 py-0.5 text-xs font-bold tracking-wider uppercase ${tone}`}
    >
      {label}
    </span>
  );
}
