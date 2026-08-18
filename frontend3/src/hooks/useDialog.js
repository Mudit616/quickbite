import { useEffect, useRef } from "react";

/**
 * useDialog
 * Shared behavior for every modal / drawer / bottom-sheet in the app
 * (Modal, CartDrawer, CustomizeModal, FilterDrawer...). Before this hook
 * each of those re-implemented its own backdrop + AnimatePresence pair
 * but none of them handled Escape-to-close, background scroll locking,
 * or returning keyboard focus to whatever opened them — so this is one
 * place to fix all of that instead of four.
 *
 * - Escape key calls onClose
 * - Locks <body> scroll while open (mobile especially benefits — no
 *   "scroll the page behind the sheet" during a drag)
 * - On close, restores focus to the element that had it before the
 *   dialog opened, so keyboard/screen-reader users aren't dropped back
 *   at the top of the page
 *
 * Returns a `panelRef` — attach it to the dialog panel so focus can be
 * moved inside on open (basic focus containment: first render puts
 * focus on the panel itself, which is enough for a scrollable region
 * with its own interactive children reachable by Tab).
 *
 * IMPORTANT — why `onClose` is held in a ref instead of being an effect
 * dependency: callers pass `onClose` as an inline arrow (`onClose={() =>
 * setOpen(false)}`) or as a handler redefined on every render (e.g.
 * AddAddressModal's `handleClose`). With `onClose` in the dependency
 * array, the open-dialog effect tore down and re-ran on *every* render
 * of the dialog's parent — and each cycle ran the cleanup's
 * "restore focus to the trigger" and then the setup's "focus the panel".
 * Typing one character into any field inside a dialog re-rendered the
 * parent, so focus was yanked out of the input on every keystroke.
 * Keying the effect solely on `open` means it now runs exactly twice
 * per dialog session — once on open, once on close — and never
 * disturbs focus while the dialog is being used.
 */
export function useDialog(open, onClose) {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Always call the newest onClose without re-running the effect below.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    triggerRef.current = document.activeElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    document.addEventListener("keydown", handleKeyDown);

    const focusTimer = setTimeout(() => panelRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      clearTimeout(focusTimer);
      // Only hand focus back if the trigger is still in the document —
      // restoring focus to a detached node silently sends it to <body>.
      const trigger = triggerRef.current;
      triggerRef.current = null;
      if (trigger instanceof HTMLElement && document.contains(trigger)) {
        trigger.focus();
      }
    };
  }, [open]);

  return panelRef;
}
