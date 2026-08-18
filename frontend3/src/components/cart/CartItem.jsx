import { motion } from "framer-motion";
import { HiOutlineTrash } from "react-icons/hi";
import QuantitySelector from "../common/QuantitySelector";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { formatSelectedOptions } from "../../utils/cartHelpers";

/**
 * CartItem — one line in the cart list. Reads/writes quantity and
 * removal straight through CartContext via useCart(); the quantity
 * number gets a small scale "pop" whenever it changes (driven by the
 * `key` on the animated span forcing a fresh mount + framer's layout).
 * Quantity/removal calls now hit the backend, so failures (e.g. a
 * dropped connection) surface as an error toast instead of silently
 * doing nothing.
 */
export default function CartItem({ line, restaurantName }) {
  const { increaseQuantity, decreaseQuantity, removeItem } = useCart();
  const { showToast } = useToast();
  const { lineId, item, quantity, selectedOptions, unitPrice } = line;

  const customizationLines = formatSelectedOptions(selectedOptions);

  const handleRemove = async () => {
    try {
      await removeItem(lineId);
      showToast(`${item.name} removed from cart`, "info");
    } catch (err) {
      showToast(err.message || "Couldn't remove that item.", "error");
    }
  };

  const handleIncrease = async () => {
    try {
      await increaseQuantity(lineId);
    } catch (err) {
      showToast(err.message || "Couldn't update quantity.", "error");
    }
  };

  const handleDecrease = async () => {
    try {
      await decreaseQuantity(lineId);
    } catch (err) {
      showToast(err.message || "Couldn't update quantity.", "error");
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex gap-4 border-b border-dashed border-line py-5 last:border-0"
    >
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-28 sm:w-28">
        <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" decoding="async" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted">{restaurantName}</p>
          <h3 className="mt-0.5 truncate font-display text-base font-semibold text-ink">{item.name}</h3>

          {customizationLines.length > 0 && (
            <ul className="mt-1 space-y-0.5">
              {customizationLines.map((line) => (
                <li key={line} className="truncate text-xs text-muted">
                  {line}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantitySelector
            quantity={quantity}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
            size="sm"
          />

          <div className="flex items-center gap-3">
            <motion.span
              key={unitPrice * quantity}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="font-ticket text-sm font-semibold text-ink"
            >
              ₹{unitPrice * quantity}
            </motion.span>
            <button
              type="button"
              aria-label={`Remove ${item.name} from cart`}
              onClick={handleRemove}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
            >
              <HiOutlineTrash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
