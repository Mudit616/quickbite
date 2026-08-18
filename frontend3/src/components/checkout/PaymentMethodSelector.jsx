import { AnimatePresence, motion } from "framer-motion";
import { HiCheckCircle } from "react-icons/hi";
import { PAYMENT_METHODS } from "../../constants/paymentMethods";
import CreditCardForm from "./CreditCardForm";
import UpiForm from "./UpiForm";
import CodInfo from "./CodInfo";
import RazorpayInfo from "./RazorpayInfo";

/**
 * PaymentMethodSelector — "Payment Methods" checkout section. Radio
 * tiles for card/UPI/COD, with the matching form/notice rendered
 * underneath the active one. Each sub-form reports its own validity
 * upward via onValidityChange so Checkout can gate Place Order.
 * Props: selected, onSelect(id), onValidityChange(valid)
 */
export default function PaymentMethodSelector({ selected, onSelect, onValidityChange }) {
  return (
    <section className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <h2 className="font-display text-lg font-semibold text-ink">Payment Method</h2>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const active = selected === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelect(method.id)}
              aria-pressed={active}
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                active ? "border-chili bg-chili/5 shadow-soft" : "border-line hover:border-chili/40"
              }`}
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${active ? "bg-chili text-paper" : "bg-paper-dim text-ink-soft"}`}>
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{method.label}</p>
                <p className="truncate text-xs text-muted">{method.description}</p>
              </div>
              {active && <HiCheckCircle className="h-5 w-5 shrink-0 text-chili" />}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={selected}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="mt-5 border-t border-dashed border-line pt-5"
        >
          {selected === "razorpay" && <RazorpayInfo onValidityChange={onValidityChange} />}
          {selected === "card" && <CreditCardForm onValidityChange={onValidityChange} />}
          {selected === "upi" && <UpiForm onValidityChange={onValidityChange} />}
          {selected === "cod" && <CodInfo />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
