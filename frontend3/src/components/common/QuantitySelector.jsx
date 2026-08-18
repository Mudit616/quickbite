import { HiMinus, HiPlus } from "react-icons/hi";

/**
 * QuantitySelector — +/- stepper.
 * Props: quantity (number), onIncrease, onDecrease, min (default 1), max (default 10), size ('sm'|'md')
 */
export default function QuantitySelector({
  quantity,
  onIncrease,
  onDecrease,
  min = 1,
  max = 10,
  size = "md",
}) {
  const isSm = size === "sm";
  const btnSize = isSm ? "h-7 w-7" : "h-8 w-8";
  const textSize = isSm ? "text-sm" : "text-base";

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-paper p-1">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={onDecrease}
        disabled={quantity <= min}
        className={`grid place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink-soft ${btnSize}`}
      >
        <HiMinus className="h-3.5 w-3.5" />
      </button>
      <span className={`w-5 text-center font-ticket font-semibold text-ink ${textSize}`}>{quantity}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={onIncrease}
        disabled={quantity >= max}
        className={`grid place-items-center rounded-full bg-chili text-paper transition-transform hover:scale-105 disabled:opacity-30 disabled:hover:scale-100 ${btnSize}`}
      >
        <HiPlus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
