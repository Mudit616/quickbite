import { motion } from "framer-motion";
import { HiOutlineClock, HiOutlineMap, HiOutlineShieldCheck, HiOutlineCreditCard } from "react-icons/hi";
import SectionHeading from "../common/SectionHeading";
import { WHY_CHOOSE_US } from "../../constants/mockData";
import { staggerContainer, fadeUp } from "../../utils/motionVariants";

const ICONS = {
  clock: HiOutlineClock,
  map: HiOutlineMap,
  shield: HiOutlineShieldCheck,
  wallet: HiOutlineCreditCard,
};

export default function WhyChooseUs() {
  return (
    <div className="rounded-[2rem] bg-ink px-6 py-14 text-paper sm:px-10">
      <SectionHeading
        eyebrow="Why QuickBite"
        title="Built for people who don't like waiting"
        align="center"
        tone="dark"
      />

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {WHY_CHOOSE_US.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <motion.div
              key={item.id}
              variants={fadeUp}
              className="rounded-2xl border border-paper/10 bg-paper/5 p-6"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-chili/20 text-chili">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-paper">{item.title}</h3>
              <p className="mt-2 text-sm text-paper/60">{item.description}</p>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
