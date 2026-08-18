import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useOrders } from "../hooks/useOrders";
import { useDebounce } from "../hooks/useDebounce";
import OrderFilters from "../components/orders/OrderFilters";
import OrderCard from "../components/orders/OrderCard";
import OrderCardSkeleton from "../components/orders/OrderCardSkeleton";
import EmptyOrders from "../components/orders/EmptyOrders";
import Pagination from "../components/common/Pagination";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

const PAGE_SIZE = 5;

/**
 * Orders — /orders, "Order History". Client-side search + status
 * filter + pagination over OrderContext's order list, which is loaded
 * from GET /orders (newest first, matches the backend's default sort).
 * Protected route — see AppRoutes.
 */
export default function Orders() {
  const { orders, ordersLoading } = useOrders();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = status === "all" || o.status === status;
      const matchesSearch =
        !q ||
        (o.orderNumber || "").toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.restaurant.name.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, debouncedSearch, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFiltering = status !== "all" || debouncedSearch.trim().length > 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Order History</h1>
      <p className="mt-1 text-sm text-muted">Track current orders and revisit past ones.</p>

      <div className="mt-6">
        <OrderFilters search={search} onSearchChange={setSearch} status={status} onStatusChange={setStatus} />
      </div>

      <div className="mt-6">
        {ordersLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <OrderCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyOrders filtered={isFiltering} />
        ) : (
          <motion.div variants={staggerContainer(0.06)} initial="hidden" animate="show" className="space-y-3">
            <AnimatePresence mode="popLayout">
              {paged.map((order) => (
                <motion.div key={order.id} variants={fadeUp}>
                  <OrderCard order={order} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {!ordersLoading && filtered.length > 0 && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
    </div>
  );
}
