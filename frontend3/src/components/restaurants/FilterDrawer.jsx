import { motion, AnimatePresence } from "framer-motion";
import { HiX } from "react-icons/hi";
import Button from "../common/Button";
import FiltersPanel from "./FiltersPanel";
import { useDialog } from "../../hooks/useDialog";

export default function FilterDrawer({ open, onClose, resultCount, ...panelProps }) {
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
            className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Filter restaurants"
            className="fixed right-0 top-0 z-50 flex h-full w-[85%] max-w-sm flex-col bg-paper shadow-lift outline-none lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-ink">Filters</h2>
              <button
                aria-label="Close filters"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-paper-dim"
              >
                <HiX className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FiltersPanel {...panelProps} />
            </div>

            <div className="border-t border-line p-4">
              <Button variant="primary" className="w-full" onClick={onClose}>
                Show {resultCount} restaurant{resultCount !== 1 ? "s" : ""}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
