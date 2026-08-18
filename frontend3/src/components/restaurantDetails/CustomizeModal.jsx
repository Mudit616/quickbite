import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiX, HiCheck } from "react-icons/hi";
import Button from "../common/Button";
import QuantitySelector from "../common/QuantitySelector";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { useDialog } from "../../hooks/useDialog";

/**
 * CustomizeModal
 * Bottom-sheet style modal (drawer on mobile, centered on larger
 * screens) for picking single/multiple-choice customization groups
 * before a food item is added to the cart. Mirrors FilterDrawer's
 * slide/backdrop pattern for visual consistency.
 */
export default function CustomizeModal({ open, onClose, item, restaurantId }) {
  const [selectedOptions, setSelectedOptions] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const unitPrice = useMemo(() => {
    let total = item.price;
    for (const group of item.customizations) {
      const selection = selectedOptions[group.id];
      if (!selection) continue;
      const ids = Array.isArray(selection) ? selection : [selection];
      for (const optionId of ids) {
        const option = group.options.find((o) => o.id === optionId);
        if (option) total += option.price;
      }
    }
    return total;
  }, [item, selectedOptions]);

  const requiredGroups = item.customizations.filter((g) => g.required);
  const canAdd = requiredGroups.every((g) => Boolean(selectedOptions[g.id]));

  const handleSingleSelect = (groupId, optionId) => {
    setSelectedOptions((prev) => ({ ...prev, [groupId]: optionId }));
  };

  const handleMultiToggle = (groupId, optionId) => {
    setSelectedOptions((prev) => {
      const current = prev[groupId] || [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      return { ...prev, [groupId]: next };
    });
  };

  const handleClose = () => {
    setSelectedOptions({});
    setQuantity(1);
    onClose();
  };

  const handleAdd = async () => {
    if (adding) return;
    setAdding(true);
    try {
      const result = await addToCart({ restaurantId, item, quantity, selectedOptions, unitPrice });
      if (result?.cancelled) return;
      showToast(`${item.name} added to cart`);
      handleClose();
    } catch (err) {
      showToast(err.message || "Couldn't add that item to your cart.", "error");
    } finally {
      setAdding(false);
    }
  };

  const panelRef = useDialog(open, handleClose);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-ink/40"
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={`Customize ${item.name}`}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-3xl bg-paper shadow-lift outline-none sm:inset-x-auto sm:left-1/2 sm:top-1/2 sm:bottom-auto sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <h2 className="truncate font-display text-lg font-semibold text-ink">{item.name}</h2>
                <p className="text-sm text-muted">Customize your order</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={handleClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-paper-dim"
              >
                <HiX className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {item.customizations.map((group) => (
                <div key={group.id} className="mb-5 last:mb-0">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-ink">{group.label}</h3>
                    <span className="text-xs text-muted">
                      {group.required ? "Required · choose 1" : "Optional"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {group.options.map((option) => {
                      const isMulti = group.type === "multiple";
                      const selection = selectedOptions[group.id];
                      const isSelected = isMulti
                        ? (selection || []).includes(option.id)
                        : selection === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            isMulti
                              ? handleMultiToggle(group.id, option.id)
                              : handleSingleSelect(group.id, option.id)
                          }
                          className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                            isSelected
                              ? "border-chili bg-chili/5 text-ink"
                              : "border-line text-ink-soft hover:border-ink/20"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`grid h-4.5 w-4.5 shrink-0 place-items-center border-2 ${
                                isMulti ? "rounded-md" : "rounded-full"
                              } ${isSelected ? "border-chili bg-chili" : "border-line"}`}
                            >
                              {isSelected && <HiCheck className="h-3 w-3 text-paper" />}
                            </span>
                            {option.label}
                          </span>
                          {option.price > 0 && (
                            <span className="font-ticket text-xs text-muted">+₹{option.price}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
              <QuantitySelector
                quantity={quantity}
                onIncrease={() => setQuantity((q) => Math.min(10, q + 1))}
                onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
              />
              <Button
                variant="primary"
                className="flex-1"
                disabled={!canAdd || adding}
                onClick={handleAdd}
              >
                {adding ? "Adding…" : `Add · ₹${unitPrice * quantity}`}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
