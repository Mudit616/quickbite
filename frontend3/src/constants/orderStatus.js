// Canonical list + display metadata for every order status, kept in
// sync with the backend's ORDER_STATUSES (src/models/Order.js). Every
// component that renders a status pill or timeline step reads from
// here so labels/colors never drift between OrderCard, OrderDetails,
// and OrderSuccess.

export const ORDER_STATUS = {
  PLACED: "placed",
  CONFIRMED: "confirmed",
  PREPARING: "preparing",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

// Canonical forward progression a normal (non-cancelled) order moves through.
export const ORDER_FLOW = [
  ORDER_STATUS.PLACED,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
];

export const STATUS_META = {
  [ORDER_STATUS.PLACED]: {
    label: "Order Placed",
    shortLabel: "Placed",
    description: "Restaurant has received your order.",
    tone: "mango",
  },
  [ORDER_STATUS.CONFIRMED]: {
    label: "Order Confirmed",
    shortLabel: "Confirmed",
    description: "Restaurant has confirmed and started prep.",
    tone: "mango",
  },
  [ORDER_STATUS.PREPARING]: {
    label: "Preparing Your Food",
    shortLabel: "Preparing",
    description: "Your food is being freshly prepared.",
    tone: "mango",
  },
  [ORDER_STATUS.OUT_FOR_DELIVERY]: {
    label: "Out for Delivery",
    shortLabel: "On the way",
    description: "Your delivery partner is on the way.",
    tone: "basil",
  },
  [ORDER_STATUS.DELIVERED]: {
    label: "Delivered",
    shortLabel: "Delivered",
    description: "Order delivered — enjoy your meal!",
    tone: "basil",
  },
  [ORDER_STATUS.CANCELLED]: {
    label: "Order Cancelled",
    shortLabel: "Cancelled",
    description: "This order was cancelled.",
    tone: "chili",
  },
};

// Statuses shown as filter chips in Order History, "all" prepended by the UI.
export const FILTERABLE_STATUSES = [
  ORDER_STATUS.PLACED,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED,
];

// Only orders sitting early in the flow can still be cancelled by the
// user — matches the backend's USER_CANCELLABLE_STATUSES exactly
// (src/services/order.service.js). Once preparation starts it's too
// late for a self-service cancel.
export const CANCELLABLE_STATUSES = [ORDER_STATUS.PLACED, ORDER_STATUS.CONFIRMED];
