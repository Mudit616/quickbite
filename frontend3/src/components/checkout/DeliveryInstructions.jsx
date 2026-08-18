import { HiOutlineChatAlt2 } from "react-icons/hi";
import { DELIVERY_INSTRUCTION_PRESETS } from "../../constants/paymentMethods";

/**
 * DeliveryInstructions — free-text note to the delivery partner, plus
 * one-tap presets that append to the text. Props: value, onChange(next)
 */
export default function DeliveryInstructions({ value, onChange }) {
  const addPreset = (preset) => {
    if (value.includes(preset)) return;
    onChange(value ? `${value}; ${preset}` : preset);
  };

  return (
    <section className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <div className="flex items-center gap-2">
        <HiOutlineChatAlt2 className="h-5 w-5 text-chili" />
        <h2 className="font-display text-lg font-semibold text-ink">Delivery Instructions</h2>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Add a note for the delivery partner (optional)"
        rows={3}
        maxLength={200}
        className="mt-4 w-full resize-none rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-chili/50 focus:outline-none"
      />

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {DELIVERY_INSTRUCTION_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => addPreset(preset)}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-chili hover:text-chili"
          >
            {preset}
          </button>
        ))}
      </div>
    </section>
  );
}
