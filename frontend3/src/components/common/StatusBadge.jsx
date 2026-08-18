import { STATUS_META } from "../../constants/orderStatus";

const TONE_CLASSES = {
  mango: "bg-mango/15 text-mango-dark",
  basil: "bg-basil/10 text-basil-dark",
  chili: "bg-chili/10 text-chili-dark",
};

/**
 * StatusBadge — small color-coded pill for an order status.
 * Props: status (key of STATUS_META), size ('sm'|'md')
 */
export default function StatusBadge({ status, size = "sm" }) {
  const meta = STATUS_META[status];
  if (!meta) return null;
  const isSm = size === "sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-ticket font-semibold ${TONE_CLASSES[meta.tone]} ${
        isSm ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
      }`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {meta.shortLabel}
    </span>
  );
}
