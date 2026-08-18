import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { HiX, HiOutlineTrash } from "react-icons/hi";
import Button from "../common/Button";
import QuantitySelector from "../common/QuantitySelector";
import EmptyCart from "./EmptyCart";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { formatSelectedOptions } from "../../utils/cartHelpers";
import { useDialog } from "../../hooks/useDialog";

/**
 * CartDrawer — the "mini cart". Mounted once in MainLayout so it can
 * slide out over any page. Purely a quick-glance + quantity-tweak
 * surface; the full experience (coupons, recommendations) lives on
 * the /cart page via the "View full cart" button.
 */
export default function CartDrawer() {
  const navigate = useNavigate();
  const { isDrawerOpen, closeDrawer, restaurant, lines, subtotal, increaseQuantity, decreaseQuantity, removeItem } =
    useCart();
  const { showToast } = useToast();
  const panelRef = useDialog(isDrawerOpen, closeDrawer);

  const handleIncrease = (lineId) => {
    increaseQuantity(lineId).catch((err) => showToast(err.message || "Couldn't update quantity.", "error"));
  };

  const handleDecrease = (lineId) => {
    decreaseQuantity(lineId).catch((err) => showToast(err.message || "Couldn't update quantity.", "error"));
  };

  const handleRemove = (lineId) => {
    removeItem(lineId).catch((err) => showToast(err.message || "Couldn't remove that item.", "error"));
  };

  const handleViewCart = () => {
    closeDrawer();
    navigate("/cart");
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-40 bg-ink/40"
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-paper shadow-lift outline-none"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">Your Cart</h2>
                {restaurant && <p className="text-xs text-muted">{restaurant.name}</p>}
              </div>
              <button
                type="button"
                aria-label="Close cart"
                onClick={closeDrawer}
                className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-paper-dim"
              >
                <HiX className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <EmptyCart compact />
              ) : (
                <AnimatePresence initial={false}>
                  {lines.map((line) => {
                    const customizationLines = formatSelectedOptions(line.selectedOptions);
                    return (
                      <motion.div
                        key={line.lineId}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24, transition: { duration: 0.18 } }}
                        className="flex gap-3 border-b border-dashed border-line py-4 last:border-0"
                      >
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                          <img
                            src={line.item.image}
                            alt={line.item.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <h3 className="truncate text-sm font-semibold text-ink">{line.item.name}</h3>
                          {customizationLines.length > 0 && (
                            <p className="truncate text-[11px] text-muted">{customizationLines.join(" · ")}</p>
                          )}
                          <div className="mt-1.5 flex items-center justify-between">
                            <QuantitySelector
                              quantity={line.quantity}
                              onIncrease={() => handleIncrease(line.lineId)}
                              onDecrease={() => handleDecrease(line.lineId)}
                              size="sm"
                            />
                            <span className="font-ticket text-xs font-semibold text-ink">
                              ₹{line.unitPrice * line.quantity}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${line.item.name}`}
                          onClick={() => handleRemove(line.lineId)}
                          className="grid h-7 w-7 shrink-0 place-items-center self-start rounded-full text-ink-soft hover:bg-paper-dim hover:text-chili"
                        >
                          <HiOutlineTrash className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {lines.length > 0 && (
              <div className="border-t border-line px-5 py-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-ink-soft">Subtotal</span>
                  <span className="font-ticket font-semibold text-ink">₹{subtotal}</span>
                </div>
                <Button variant="primary" size="md" className="w-full" onClick={handleViewCart}>
                  View Full Cart
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
