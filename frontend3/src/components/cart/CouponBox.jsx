import { useState } from "react";
import { HiOutlineTicket, HiX } from "react-icons/hi";
import Button from "../common/Button";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";

// The backend's real coupon set (coupon.service.js) — WELCOME50 (50% up
// to ₹100), FLAT100 (flat ₹100 off), FREEDEL (free delivery). Shown as
// quick-pick chips so people don't have to know these codes exist.
// Apply now runs through useCart().applyCoupon, which calls the real
// POST /cart/coupon endpoint, so these are validated for real.
const QUICK_PICK_CODES = ["WELCOME50", "FLAT100", "FREEDEL"];

/**
 * CouponBox — text input + apply button when no coupon is active, or a
 * pill showing the applied code with a remove (x) once one is.
 */
export default function CouponBox() {
  const { appliedCoupon, applyCoupon, removeCoupon } = useCart();
  const { showToast } = useToast();
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!code.trim() || submitting) return;
    setSubmitting(true);
    try {
      const result = await applyCoupon(code);
      showToast(result.message, result.success ? "success" : "error");
      if (result.success) setCode("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async () => {
    try {
      await removeCoupon();
      showToast("Coupon removed", "info");
    } catch (err) {
      showToast(err.message || "Couldn't remove the coupon.", "error");
    }
  };

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-basil bg-basil/5 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-basil/15 text-basil-dark">
            <HiOutlineTicket className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{appliedCoupon.code} applied</p>
            <p className="truncate text-xs text-muted">{appliedCoupon.label}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Remove coupon"
          onClick={handleRemove}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
        >
          <HiX className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleApply} className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5">
          <HiOutlineTicket className="h-4 w-4 shrink-0 text-muted" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter coupon code"
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
        <Button type="submit" variant="dark" size="sm" disabled={!code.trim() || submitting}>
          {submitting ? "Checking…" : "Apply"}
        </Button>
      </form>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {QUICK_PICK_CODES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setCode(code)}
            className="rounded-full border border-line px-2.5 py-1 font-ticket text-[11px] font-semibold text-ink-soft transition-colors hover:border-chili hover:text-chili"
          >
            {code}
          </button>
        ))}
      </div>
    </div>
  );
}
