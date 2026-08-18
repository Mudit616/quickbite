import { HiOutlineExclamation } from "react-icons/hi";
import Modal from "../common/Modal";
import Button from "../common/Button";

/**
 * CancelOrderModal — confirm-before-cancel dialog. Props: open, onClose(), onConfirm()
 */
export default function CancelOrderModal({ open, onClose, onConfirm }) {
  return (
    <Modal open={open} onClose={onClose} title="Cancel this order?">
      <div className="flex items-start gap-3 rounded-2xl bg-chili/5 p-4">
        <HiOutlineExclamation className="mt-0.5 h-5 w-5 shrink-0 text-chili" />
        <p className="text-sm text-ink-soft">
          This can't be undone. The restaurant will be notified immediately and any payment made will be refunded per
          policy.
        </p>
      </div>

      <div className="mt-5 flex gap-2.5">
        <Button variant="outline" size="md" className="flex-1" onClick={onClose}>
          Keep Order
        </Button>
        <Button
          variant="primary"
          size="md"
          className="flex-1 !bg-chili hover:!bg-chili-dark"
          onClick={onConfirm}
        >
          Cancel Order
        </Button>
      </div>
    </Modal>
  );
}
