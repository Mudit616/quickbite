import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useOrders } from "../hooks/useOrders";
import SuccessCheck from "../components/orderSuccess/SuccessCheck";
import OrderSuccessSummary from "../components/orderSuccess/OrderSuccessSummary";
import PageLoader from "../components/common/PageLoader";

/**
 * OrderSuccess — /order-success/:orderId. Placing an order (Checkout)
 * already lands the fresh order in OrderContext's cache, so this is
 * normally an instant read — fetchOrder() is still called so a direct
 * link or hard refresh resolves too. If the id doesn't resolve to a
 * real order, send the visitor to Order History instead of showing a
 * broken confirmation.
 *
 * Status is tracked explicitly ("loading" / "ready" / "not-found")
 * rather than being derived from orderDetailLoading (which starts
 * false in the provider, before the fetch effect has even run) — that
 * was letting the very first render fall through to the not-found
 * redirect before a fetch had been attempted.
 */
export default function OrderSuccess() {
  const { orderId } = useParams();
  const { getOrderById, fetchOrder } = useOrders();
  const order = getOrderById(orderId);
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

  if (status === "not-found") {
    return <Navigate to="/orders" replace />;
  }

  if (status !== "ready" || !order) {
    return <PageLoader />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
      <SuccessCheck />

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
        <h1 className="mt-6 font-display text-3xl font-semibold text-ink sm:text-4xl">Order Placed!</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Thanks for your order — {order.restaurant.name} is getting it ready.
        </p>
      </motion.div>

      <OrderSuccessSummary order={order} />
    </div>
  );
}
