import { motion } from "framer-motion";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { fadeUp, fadeIn, staggerContainer } from "../../utils/motionVariants";

export default function DownloadApp() {
  return (
    <motion.div
      variants={staggerContainer(0.12)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-[2rem] bg-paper-dim px-6 py-14 sm:px-10 lg:grid-cols-2"
    >
      <div>
        <motion.span
          variants={fadeUp}
          className="font-ticket text-xs uppercase tracking-widest text-chili"
        >
          Get the app
        </motion.span>
        <motion.h2
          variants={fadeUp}
          className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl"
        >
          Order faster from your pocket
        </motion.h2>
        <motion.p variants={fadeUp} className="mt-3 max-w-md text-base text-muted">
          Live order tracking, saved addresses, and one-tap reorders — the
          QuickBite app is the fastest way to eat.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-7 flex flex-wrap gap-3">
          <button className="flex items-center gap-3 rounded-xl bg-ink px-5 py-3 text-paper transition-transform hover:scale-[1.03]">
            <FaApple className="h-6 w-6" />
            <span className="text-left leading-tight">
              <span className="block text-[10px] text-paper/60">Download on the</span>
              <span className="block text-sm font-semibold">App Store</span>
            </span>
          </button>
          <button className="flex items-center gap-3 rounded-xl bg-ink px-5 py-3 text-paper transition-transform hover:scale-[1.03]">
            <FaGooglePlay className="h-5 w-5" />
            <span className="text-left leading-tight">
              <span className="block text-[10px] text-paper/60">Get it on</span>
              <span className="block text-sm font-semibold">Google Play</span>
            </span>
          </button>
        </motion.div>
      </div>

      <motion.div variants={fadeIn} className="relative mx-auto w-full max-w-[280px]">
        <div className="overflow-hidden rounded-[2.5rem] border-8 border-ink shadow-lift">
          <img
            src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80"
            alt="QuickBite app preview showing a food order"
            className="aspect-[9/18] w-full object-cover"
            loading="lazy" decoding="async"
          />
        </div>
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-8 top-10 rounded-2xl bg-paper p-3 shadow-lift"
        >
          <p className="font-ticket text-[10px] text-muted">Order status</p>
          <p className="text-sm font-semibold text-basil-dark">Out for delivery</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
