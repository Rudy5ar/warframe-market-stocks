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
    return <span className="text-xs text-platinum-faint">—</span>;
  }

  const key = recommendation.toLowerCase();
  const label = LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
  const dot = GOOD_BUY.has(key)
    ? "bg-teal"
    : GOOD_SELL.has(key)
      ? "bg-gold"
      : WARN.has(key)
        ? "bg-red"
        : "bg-platinum-faint";
  const tone = GOOD_BUY.has(key)
    ? "text-teal"
    : GOOD_SELL.has(key)
      ? "text-gold"
      : WARN.has(key)
        ? "text-red"
        : "text-platinum-dim";

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${tone}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
