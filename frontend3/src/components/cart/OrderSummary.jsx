import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Button from "../common/Button";
import CouponBox from "./CouponBox";
import { useCart } from "../../hooks/useCart";

/**
 * OrderSummary — the bill card: coupon box on top, then a line-by-line
 * breakdown (subtotal / delivery / taxes / discount) and the grand
 * total. Proceeding to checkout hands off to /checkout, which builds
 * its own bill view (CheckoutOrderSummary) from the same cart state.
 */
export default function OrderSummary() {
  const { subtotal, deliveryFee, taxes, discount, grandTotal, appliedCoupon } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate("/checkout");
  };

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

      <Button variant="primary" size="lg" className="mt-5 w-full" onClick={handleCheckout}>
        Proceed to Checkout
      </Button>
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
