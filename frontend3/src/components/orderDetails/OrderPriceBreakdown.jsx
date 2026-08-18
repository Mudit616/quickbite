/**
 * OrderPriceBreakdown — "Price Breakdown" for Order Details. Same
 * line-item shape as cart/checkout summaries, but read-only (no
 * coupon box, no CTA) since the order is already placed.
 */
export default function OrderPriceBreakdown({ order }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <h2 className="font-display text-lg font-semibold text-ink">Price Breakdown</h2>

      <div className="mt-4 space-y-2.5 text-sm">
        <Row label="Subtotal" value={`₹${order.subtotal}`} />
        <Row label="Delivery Fee" value={order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`} />
        <Row label="Taxes & Charges" value={`₹${order.taxes}`} />
        {order.discount > 0 && <Row label="Discount" value={`- ₹${order.discount}`} valueClassName="text-basil-dark" />}
        {order.promoCode && <Row label="Promo Applied" value={order.promoCode} valueClassName="text-basil-dark" />}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <span className="font-display text-base font-semibold text-ink">Grand Total</span>
        <span className="font-ticket text-xl font-bold text-ink">₹{order.grandTotal}</span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-dashed border-line pt-4 text-xs text-muted">
        <span>Payment Method</span>
        <span className="font-medium uppercase text-ink-soft">{order.paymentMethod}</span>
      </div>

      {order.instructions && (
        <div className="mt-3 rounded-xl bg-paper-dim px-3.5 py-2.5 text-xs text-ink-soft">
          <span className="font-semibold text-ink">Note: </span>
          {order.instructions}
        </div>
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
