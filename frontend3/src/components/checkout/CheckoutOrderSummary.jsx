import { motion } from "framer-motion";
import Button from "../common/Button";
import CouponBox from "../cart/CouponBox";
import { useCart } from "../../hooks/useCart";

/**
 * CheckoutOrderSummary — checkout's bill card: promo code box, line
 * items, grand total, and the Place Order CTA. Mirrors cart's
 * OrderSummary layout but swaps "Proceed to Checkout" for a
 * Place-Order action gated on address + payment validity.
 * Props: canPlaceOrder (bool), placing (bool), onPlaceOrder()
 */
export default function CheckoutOrderSummary({ canPlaceOrder, placing, onPlaceOrder }) {
  const { subtotal, deliveryFee, taxes, discount, grandTotal, appliedCoupon } = useCart();

  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <h2 className="font-display text-lg font-semibold text-ink">Order Summary</h2>

      <div className="mt-4">
        <CouponBox />
      </div>

      <div className="mt-5 space-y-2.5 border-t border-dashed border-line pt-4 text-sm">
        <Row label="Subtotal" value={`₹${subtotal}`} />
        <Row
          label="Delivery Fee"
          value={
            appliedCoupon?.type === "shipping" && deliveryFee > 0 ? (
              <span className="flex items-center gap-1.5">
                <span className="text-muted line-through">₹{deliveryFee}</span>
                <span className="font-semibold text-basil-dark">FREE</span>
              </span>
            ) : deliveryFee === 0 ? (
              "FREE"
            ) : (
              `₹${deliveryFee}`
            )
          }
        />
        <Row label="Taxes & Charges" value={`₹${taxes}`} />
        {discount > 0 && <Row label="Discount" value={`- ₹${discount}`} valueClassName="text-basil-dark" />}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <span className="font-display text-base font-semibold text-ink">Grand Total</span>
        <motion.span
          key={grandTotal}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.25 }}
          className="font-ticket text-xl font-bold text-ink"
        >
          ₹{grandTotal}
        </motion.span>
      </div>

      <Button
        variant="primary"
        size="lg"
        className="mt-5 w-full"
        disabled={!canPlaceOrder || placing}
        onClick={onPlaceOrder}
      >
        {placing ? "Placing Order…" : "Place Order"}
      </Button>

      {!canPlaceOrder && !placing && (
        <p className="mt-2 text-center text-xs text-muted">Select a delivery address and payment details to continue.</p>
      )}
    </div>
  );
}

function Row({ label, value, valueClassName = "text-ink" }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-soft">{label}</span>
      <span className={`font-ticket font-medium ${valueClassName}`}>{value}</span>
    </div>
  );
}
