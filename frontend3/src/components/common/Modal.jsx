import { AnimatePresence, motion } from "framer-motion";
import { HiX } from "react-icons/hi";
import { useDialog } from "../../hooks/useDialog";

/**
 * Modal — centered dialog on desktop, bottom-sheet-ish on mobile.
 * Distinct from CustomizeModal/FilterDrawer (which are pure bottom
 * sheets) since checkout/order dialogs are short forms and confirms
 * that read better centered. Props: open, onClose, title, children,
 * maxWidth (tailwind class, default "max-w-md").
 *
 * Escape-to-close, background scroll lock, and focus restore on close
 * all come from useDialog — see that hook for why it's shared.
 */
export default function Modal({ open, onClose, title, children, maxWidth = "max-w-md" }) {
  const panelRef = useDialog(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className={`max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-paper p-6 shadow-lift outline-none sm:rounded-3xl ${maxWidth}`}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={onClose}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
                >
                  <HiX className="h-5 w-5" />
                </button>
              </div>
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
