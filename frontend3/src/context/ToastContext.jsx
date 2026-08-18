import { createContext, useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiCheckCircle, HiXCircle, HiOutlineInformationCircle, HiX } from "react-icons/hi";

export const ToastContext = createContext(null);

let idCounter = 0;
const AUTO_DISMISS_MS = 2600;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const scheduleDismiss = useCallback(
    (id, delay = AUTO_DISMISS_MS) => {
      clearTimeout(timers.current.get(id));
      timers.current.set(
        id,
        setTimeout(() => dismissToast(id), delay)
      );
    },
    [dismissToast]
  );

  const showToast = useCallback(
    (message, type = "success") => {
      setToasts((prev) => {
        const existing = prev.find((t) => t.message === message && t.type === type);
        if (existing) {
          // Same toast already showing (e.g. several requests failing
          // at once) — just refresh its dismiss timer instead of
          // stacking an identical duplicate entry.
          scheduleDismiss(existing.id);
          return prev;
        }
        const id = ++idCounter;
        scheduleDismiss(id);
        return [...prev, { id, message, type }];
      });
    },
    [scheduleDismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast viewport — fixed, above everything, stacks newest at bottom.
          aria-live="polite" + role="status" so screen readers announce
          new toasts without interrupting whatever the user is doing —
          neither attribute existed before, so toasts were silent to
          assistive tech. */}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => clearTimeout(timers.current.get(t.id))}
              onMouseLeave={() => scheduleDismiss(t.id, 1200)}
              className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-ink pl-4 pr-2 py-2.5 text-sm font-medium text-paper shadow-lift"
            >
              {t.type === "success" ? (
                <HiCheckCircle className="h-4.5 w-4.5 shrink-0 text-basil" />
              ) : t.type === "error" ? (
                <HiXCircle className="h-4.5 w-4.5 shrink-0 text-chili" />
              ) : (
                <HiOutlineInformationCircle className="h-4.5 w-4.5 shrink-0 text-mango" />
              )}
              <span className="py-0.5">{t.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-paper/60 transition-colors hover:bg-paper/10 hover:text-paper"
              >
                <HiX className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
