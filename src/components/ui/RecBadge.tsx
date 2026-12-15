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
  const tone = GOOD_BUY.has(key)
    ? "text-teal"
    : GOOD_SELL.has(key)
      ? "text-gold"
      : WARN.has(key)
        ? "text-red"
        : "text-platinum-dim";

  return (
    <span className={`text-xs font-medium whitespace-nowrap ${tone}`}>
      {label}
    </span>
  );
}
