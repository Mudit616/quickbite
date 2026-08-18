import { useEffect } from "react";
import { HiOutlineShieldCheck } from "react-icons/hi";

/**
 * RazorpayInfo — shown under the "Pay with Razorpay" tile. Unlike
 * CreditCardForm/UpiForm (cosmetic-only mocks), Razorpay collects card/
 * UPI/netbanking details inside its own secure Checkout widget, so
 * there's nothing to collect here — this is just an explanatory note.
 * Always reports itself as valid: "Place Order" opens the Razorpay
 * widget directly (see Checkout.jsx#handlePlaceOrder), which is where
 * the actual payment details are entered.
 * Props: onValidityChange(valid: bool)
 */
export default function RazorpayInfo({ onValidityChange }) {
  useEffect(() => {
    onValidityChange?.(true);
  }, [onValidityChange]);

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper-dim p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper text-chili shadow-soft">
        <HiOutlineShieldCheck className="h-5 w-5" />
      </span>
      <p className="text-sm text-ink-soft">
        You'll be redirected to Razorpay's secure checkout to pay by card, UPI, netbanking, or wallet.
      </p>
    </div>
  );
}
