import { motion } from "framer-motion";
import { HiStar, HiOutlineClock } from "react-icons/hi";
import SearchBar from "./SearchBar";
import { fadeUp, fadeIn, staggerContainer } from "../../utils/motionVariants";

const STATS = [
  { label: "Partner kitchens", value: "3,200+" },
  { label: "Cities served", value: "40+" },
  { label: "Avg. delivery", value: "27 min" },
];

export default function Hero() {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient chili-glow backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-[32rem] w-[32rem] rounded-full bg-chili/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-mango/10 blur-3xl"
      />

      <motion.div
        variants={staggerContainer(0.15)}
        initial="hidden"
        animate="show"
        className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-20"
      >
        {/* Left: copy + search */}
        <div>
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-paper-dim px-3 py-1.5 font-ticket text-xs text-ink-soft"
          >
            <HiOutlineClock className="h-3.5 w-3.5 text-chili" />
            Now delivering across 40+ cities
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl lg:text-[3.4rem]"
          >
            Hot food,
            <br />
            <span className="italic text-chili">quick route.</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-5 max-w-md text-base text-muted">
            Order from 3,200+ verified kitchens near you. Real-time tracking,
            honest delivery times, no surprises at checkout.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8">
            <SearchBar />
          </motion.div>

          <motion.dl
            variants={fadeUp}
            className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-dashed border-line pt-6"
          >
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-ticket text-xs uppercase tracking-wide text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Right: image collage with floating info cards */}
        <motion.div variants={fadeIn} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.25rem] shadow-lift">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
              alt="Chef plating a fresh order in an open kitchen"
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
          </div>

          {/* Floating rating card */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-6 top-8 flex items-center gap-3 rounded-2xl bg-paper/95 p-3 pr-4 shadow-lift backdrop-blur sm:-left-10"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-mango/15 text-mango-dark">
              <HiStar className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold leading-none text-ink">4.8</p>
              <p className="mt-1 text-[11px] text-muted">from 28k+ orders</p>
            </div>
          </motion.div>

          {/* Floating delivery-time card */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -right-4 bottom-10 flex items-center gap-3 rounded-2xl bg-ink p-3 pr-4 text-paper shadow-lift sm:-right-8"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-paper/10">
              <HiOutlineClock className="h-5 w-5 text-mango" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold leading-none">27 min</p>
              <p className="mt-1 text-[11px] text-paper/60">avg. delivery time</p>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
