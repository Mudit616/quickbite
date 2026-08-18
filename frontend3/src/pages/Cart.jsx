import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineTrash, HiChevronLeft } from "react-icons/hi";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import CartItem from "../components/cart/CartItem";
import CartItemSkeleton from "../components/cart/CartItemSkeleton";
import OrderSummary from "../components/cart/OrderSummary";
import EmptyCart from "../components/cart/EmptyCart";
import CartRecommendations from "../components/cart/CartRecommendations";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

export default function Cart() {
  // `loading` now reflects CartContext's real GET /cart fetch instead
  // of a fixed simulated delay, so the skeleton shows for exactly as
  // long as the backend actually takes.
  const { restaurant, lines, clearCart, isLoading: loading } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const handleClearCart = async () => {
    try {
      await clearCart();
      showToast("Cart cleared", "info");
    } catch (err) {
      showToast(err.message || "Couldn't clear the cart.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/restaurants" className="inline-flex items-center gap-1 text-sm text-muted hover:text-chili">
            <HiChevronLeft className="h-4 w-4" />
            Continue shopping
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">Your Cart</h1>
          {!loading && restaurant && <p className="mt-1 text-sm text-muted">Ordering from {restaurant.name}</p>}
        </div>

        {!loading && lines.length > 0 && (
          <button
            type="button"
            onClick={handleClearCart}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-chili hover:text-chili"
          >
            <HiOutlineTrash className="h-4 w-4" />
            <span className="hidden sm:inline">Clear cart</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingState />
      ) : lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
              <AnimatePresence initial={false}>
                {lines.map((line) => (
                  <CartItem key={line.lineId} line={line} restaurantName={restaurant?.name} />
                ))}
              </AnimatePresence>
            </div>

            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
              className="mt-10"
            >
              <motion.div variants={fadeUp}>
                <CartRecommendations />
              </motion.div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <OrderSummary />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
          {Array.from({ length: 3 }).map((_, i) => (
            <CartItemSkeleton key={i} />
          ))}
        </div>
      </div>
      <div className="lg:col-span-1">
        <div className="h-80 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      </div>
    </div>
  );
}
