import { useEffect, useState } from "react";
import { HiOutlineQrcode } from "react-icons/hi";

const UPI_APPS = ["Google Pay", "PhonePe", "Paytm", "BHIM"];

/**
 * UpiForm — mock UPI id entry + quick-pick "app" chips (cosmetic only).
 * Props: onValidityChange(valid: bool)
 */
export default function UpiForm({ onValidityChange }) {
  const [upiId, setUpiId] = useState("");
  const isValid = /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim());

  useEffect(() => {
    onValidityChange?.(isValid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValid]);

  return (
    <div className="space-y-3.5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-soft">UPI ID</label>
        <div className="flex items-center gap-2.5 rounded-xl border border-line bg-paper px-3.5 py-2.5 focus-within:border-chili/50">
          <HiOutlineQrcode className="h-4.5 w-4.5 shrink-0 text-muted" />
          <input
            type="text"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder="yourname@upi"
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {UPI_APPS.map((app) => (
          <span
            key={app}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft"
          >
            {app}
          </span>
        ))}
      </div>
    </div>
  );
}
