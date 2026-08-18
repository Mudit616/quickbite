import { useEffect, useState } from "react";
import { HiOutlineCreditCard } from "react-icons/hi";

/**
 * CreditCardForm — mock card entry UI (formatted number/expiry, CVV).
 * Nothing is transmitted or stored anywhere; purely a believable
 * frontend surface. Reports validity upward so Checkout can gate
 * "Place Order" on a plausibly-complete card.
 * Props: onValidityChange(valid: bool)
 */
export default function CreditCardForm({ onValidityChange }) {
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const digits = number.replace(/\D/g, "");
  const isValid = digits.length === 16 && name.trim().length > 1 && /^\d{2}\/\d{2}$/.test(expiry) && cvv.length === 3;

  useEffect(() => {
    onValidityChange?.(isValid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValid]);

  const formatNumber = (raw) => {
    const d = raw.replace(/\D/g, "").slice(0, 16);
    return d.replace(/(.{4})/g, "$1 ").trim();
  };

  const formatExpiry = (raw) => {
    const d = raw.replace(/\D/g, "").slice(0, 4);
    if (d.length <= 2) return d;
    return `${d.slice(0, 2)}/${d.slice(2)}`;
  };

  return (
    <div className="space-y-3.5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-soft">Card Number</label>
        <div className="flex items-center gap-2.5 rounded-xl border border-line bg-paper px-3.5 py-2.5 focus-within:border-chili/50">
          <HiOutlineCreditCard className="h-4.5 w-4.5 shrink-0 text-muted" />
          <input
            type="text"
            inputMode="numeric"
            value={number}
            onChange={(e) => setNumber(formatNumber(e.target.value))}
            placeholder="1234 5678 9012 3456"
            className="w-full bg-transparent font-ticket text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-soft">Name on Card</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Aarav Sharma"
          className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-chili/50 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-soft">Expiry (MM/YY)</label>
          <input
            type="text"
            inputMode="numeric"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            placeholder="08/29"
            className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 font-ticket text-sm text-ink placeholder:text-muted focus:border-chili/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-soft">CVV</label>
          <input
            type="password"
            inputMode="numeric"
            maxLength={3}
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
            placeholder="•••"
            className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 font-ticket text-sm text-ink placeholder:text-muted focus:border-chili/50 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
