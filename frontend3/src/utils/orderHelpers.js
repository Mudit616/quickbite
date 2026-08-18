import { ORDER_FLOW, ORDER_STATUS, STATUS_META } from "../constants/orderStatus";

/** Short human order number like "QB-48213" — cosmetic only, not a real id. */
export function generateOrderNumber() {
  const rand = Math.floor(10000 + Math.random() * 89999);
  return `QB-${rand}`;
}

/** e.g. "24 Jul 2026, 8:42 PM" */
export function formatOrderDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** e.g. "24 Jul 2026" */
export function formatOrderDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/**
 * buildTimeline
 * Produces the ordered list of {status, label, description, time, done, active}
 * steps for OrderTimeline, given the order's current status and when it was placed.
 * Cancelled orders show a single-branch timeline (placed -> cancelled).
 */
export function buildTimeline(status, placedAt) {
  if (status === ORDER_STATUS.CANCELLED) {
    return [
      stepFor(ORDER_STATUS.PLACED, placedAt, true, false),
      stepFor(ORDER_STATUS.CANCELLED, placedAt, true, true, 4),
    ];
  }

  const currentIndex = ORDER_FLOW.indexOf(status);
  return ORDER_FLOW.map((stepStatus, i) => {
    const done = i <= currentIndex;
    const active = i === currentIndex;
    return stepFor(stepStatus, placedAt, done, active, i * 7);
  });
}

function stepFor(status, placedAt, done, active, minutesOffset = 0) {
  const meta = STATUS_META[status];
  const time = done ? new Date(new Date(placedAt).getTime() + minutesOffset * 60000).toISOString() : null;
  return { status, label: meta.label, description: meta.description, time, done, active };
}

/** Restaurant deliveryTime is a "typical" minutes figure; ETA is a small range around it. */
export function estimateEtaRange(deliveryTimeMinutes = 30) {
  const low = Math.max(10, deliveryTimeMinutes - 5);
  const high = deliveryTimeMinutes + 5;
  return `${low}-${high} min`;
}

/** Plain-text "invoice" — good enough for a frontend-only download affordance. */
export function buildInvoiceText(order) {
  const lines = [];
  lines.push("QUICKBITE — TAX INVOICE");
  lines.push("========================================");
  lines.push(`Order: ${order.orderNumber || order.id}`);
  lines.push(`Placed: ${formatOrderDateTime(order.placedAt)}`);
  lines.push(`Restaurant: ${order.restaurant.name}`);
  lines.push("----------------------------------------");
  order.items.forEach((it) => {
    lines.push(`${it.quantity} x ${it.name}  —  ₹${it.unitPrice * it.quantity}`);
  });
  lines.push("----------------------------------------");
  lines.push(`Subtotal:        ₹${order.subtotal}`);
  lines.push(`Delivery Fee:    ₹${order.deliveryFee}`);
  lines.push(`Taxes & Charges: ₹${order.taxes}`);
  if (order.discount > 0) lines.push(`Discount:       -₹${order.discount}`);
  lines.push(`Grand Total:     ₹${order.grandTotal}`);
  lines.push("========================================");
  lines.push(`Payment Method: ${order.paymentMethod.toUpperCase()}`);
  lines.push(`Delivered to: ${order.address.fullAddress}`);
  lines.push("");
  lines.push("Thank you for ordering with QuickBite!");
  return lines.join("\n");
}

/** Triggers a client-side download of the invoice — no server involved. */
export function downloadInvoice(order) {
  const text = buildInvoiceText(order);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${order.id}-invoice.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
