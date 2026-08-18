import { HiOutlineCreditCard, HiOutlineQrcode, HiOutlineCash, HiOutlineShieldCheck } from "react-icons/hi";

// Payment method tiles shown at checkout. Kept in sync with the
// backend's PAYMENT_METHODS (src/models/Order.js) — cod, card, upi,
// razorpay.
export const PAYMENT_METHODS = [
  {
    id: "razorpay",
    label: "Pay with Razorpay",
    description: "Card, UPI, netbanking & wallets — secured checkout",
    icon: HiOutlineShieldCheck,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    description: "Visa, Mastercard, RuPay & more",
    icon: HiOutlineCreditCard,
  },
  {
    id: "upi",
    label: "UPI",
    description: "Pay via any UPI app",
    icon: HiOutlineQrcode,
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order arrives",
    icon: HiOutlineCash,
  },
];

export const DELIVERY_INSTRUCTION_PRESETS = [
  "Leave at the door",
  "Avoid ringing the bell",
  "Call on arrival",
  "Hand it to security",
];
