import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { HiOutlineHeart, HiX } from "react-icons/hi";
import Section from "../components/common/Section";
import { useWishlist } from "../hooks/useWishlist";
import { fadeUp, staggerContainer } from "../utils/motionVariants";

/**
 * Wishlist — lists every saved restaurant/dish from WishlistContext
 * (shared by every heart icon across the app). Each entry stores a
 * small self-contained snapshot (name/image/subtitle/price/path), so
 * this page renders straight from local state with no extra fetch.
 */
export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();

  if (items.length === 0) {
    return (
      <Section className="!py-16 max-w-3xl">
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-paper-dim text-chili">
            <HiOutlineHeart className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold text-ink">Your wishlist is empty</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Tap the heart on any dish or restaurant to save it here for later.
          </p>
          <Link
            to="/restaurants"
            className="mt-6 inline-flex rounded-full bg-chili px-6 py-2.5 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
          >
            Find something you'll love
          </Link>
        </motion.div>
      </Section>
    );
  }

  return (
    <Section className="!py-16 max-w-5xl">
      <motion.div variants={fadeUp} initial="hidden" animate="show">
        <h1 className="font-display text-3xl font-semibold text-ink">Your wishlist</h1>
        <p className="mt-1 text-sm text-muted">
          {items.length} saved {items.length === 1 ? "item" : "items"} — tap the heart again to remove.
        </p>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="show"
        className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {items.map((it) => (
            <motion.article
              key={`${it.type}:${it.id}`}
              layout
              variants={fadeUp}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group overflow-hidden rounded-2xl border border-line bg-paper shadow-soft transition-shadow hover:shadow-lift"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                {it.path ? (
                  <Link to={it.path} className="block h-full w-full">
                    <img
                      src={it.image}
                      alt={it.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>
                ) : (
                  <img
                    src={it.image}
                    alt={it.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                )}

                <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 font-ticket text-[10px] font-bold uppercase tracking-wide text-ink-soft backdrop-blur">
                  {it.type === "restaurant" ? "Restaurant" : "Dish"}
                </span>

                <button
                  type="button"
                  aria-label={`Remove ${it.name} from wishlist`}
                  onClick={() => removeFromWishlist(it.type, it.id)}
                  className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-paper/90 text-ink-soft backdrop-blur transition-colors hover:text-chili"
                >
                  <HiX className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4">
                {it.path ? (
                  <Link to={it.path}>
                    <h3 className="font-display text-base font-semibold leading-snug text-ink hover:text-chili">
                      {it.name}
                    </h3>
                  </Link>
                ) : (
                  <h3 className="font-display text-base font-semibold leading-snug text-ink">{it.name}</h3>
                )}
                {it.subtitle && <p className="mt-1 truncate text-sm text-muted">{it.subtitle}</p>}
                {typeof it.price === "number" && (
                  <p className="mt-2 font-ticket text-sm font-bold text-ink">₹{it.price}</p>
                )}
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </Section>
  );
}
