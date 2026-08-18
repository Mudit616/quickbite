import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiChevronLeft, HiOutlineBan } from "react-icons/hi";
import { useOrders } from "../hooks/useOrders";
import { useToast } from "../hooks/useToast";
import { CANCELLABLE_STATUSES } from "../constants/orderStatus";
import OrderRestaurantInfo from "../components/orderDetails/OrderRestaurantInfo";
import OrderItemsList from "../components/orderDetails/OrderItemsList";
import OrderTimeline from "../components/orderDetails/OrderTimeline";
import OrderPriceBreakdown from "../components/orderDetails/OrderPriceBreakdown";
import CancelOrderModal from "../components/orderDetails/CancelOrderModal";
import Button from "../components/common/Button";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

/**
 * OrderDetails — /orders/:orderId. Full picture of a single order:
 * restaurant recap, items, live-ish status timeline, and the bill.
 * `orderId` here is the backend's Mongo _id (GET /orders/:id), so a
 * direct link or hard refresh needs its own fetch rather than trusting
 * whatever's already in OrderContext's list cache — fetchOrder() below
 * covers both cases (cache hit or miss) the same way.
 * Cancel Order is only offered while the order is still in an early,
 * cancellable stage (see CANCELLABLE_STATUSES).
 */
export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { getOrderById, fetchOrder, cancelOrder } = useOrders();
  const { showToast } = useToast();
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const order = getOrderById(orderId);
  // Explicit local status ("loading" / "ready" / "not-found"), same
  // pattern as OrderSuccess.jsx — the shared, provider-level
  // orderDetailLoading flag defaults to false before the fetch effect
  // below has had a chance to run, which was letting the very first
  // render fall through to the "not found" block.
  const [status, setStatus] = useState(order ? "ready" : "loading");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (order) {
      setStatus("ready");
      return undefined;
    }
    let cancelled = false;
    setStatus("loading");
    fetchOrder(orderId)
      .then(() => {
        if (!cancelled) setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("not-found");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (!order) {
    if (status !== "not-found") {
      return (
        <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm text-muted">Loading order…</p>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-semibold text-ink">Order not found</h1>
        <p className="mt-2 text-sm text-muted">This order doesn't exist or may have been cleared.</p>
        <Link
          to="/orders"
          className="mt-6 inline-flex rounded-full bg-chili px-6 py-2.5 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
        >
          Back to Order History
        </Link>
      </div>
    );
  }

  const canCancel = CANCELLABLE_STATUSES.includes(order.status);

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      await cancelOrder(order.id);
      setCancelModalOpen(false);
      showToast("Order cancelled", "info");
    } catch (err) {
      showToast(err.message || "Couldn't cancel this order.", "error");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-chili"
        >
          <HiChevronLeft className="h-4 w-4" />
          Back to Order History
        </button>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">Order Details</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <motion.div variants={staggerContainer(0.08)} initial="hidden" animate="show" className="space-y-5 lg:col-span-2">
          <motion.div variants={fadeUp}>
            <OrderRestaurantInfo order={order} />
          </motion.div>
          <motion.div variants={fadeUp}>
            <OrderItemsList items={order.items} />
          </motion.div>
          <motion.div variants={fadeUp}>
            <OrderTimeline timeline={order.timeline} />
          </motion.div>
        </motion.div>

        <div className="lg:col-span-1">
          <div className="space-y-5 lg:sticky lg:top-24">
            <OrderPriceBreakdown order={order} />

            {canCancel && (
              <Button
                variant="outline"
                size="md"
                className="w-full !border-chili/40 !text-chili hover:!border-chili"
                onClick={() => setCancelModalOpen(true)}
                disabled={cancelling}
              >
                <HiOutlineBan className="h-4 w-4" />
                Cancel Order
              </Button>
            )}
          </div>
        </div>
      </div>

      <CancelOrderModal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
