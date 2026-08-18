import { useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineTicket, HiOutlineClipboardCopy, HiCheck } from "react-icons/hi";
import SectionHeading from "../common/SectionHeading";
import { OFFERS } from "../../constants/mockData";
import { staggerContainer, fadeUp } from "../../utils/motionVariants";

const ACCENTS = {
  chili: "bg-chili/10 text-chili-dark",
  basil: "bg-basil/10 text-basil-dark",
  mango: "bg-mango/15 text-mango-dark",
};

function OfferCard({ offer }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(offer.code);
    } catch {
      /* clipboard unavailable — still flip the UI state */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -4 }}
      className="relative overflow-hidden rounded-2xl border border-line bg-paper p-6 shadow-soft"
    >
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${ACCENTS[offer.accent]}`}>
        <HiOutlineTicket className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink">{offer.title}</h3>
      <p className="mt-1 text-sm text-muted">{offer.subtitle}</p>

      <button
        onClick={handleCopy}
        className="mt-5 flex w-full items-center justify-between rounded-xl border border-dashed border-line bg-paper-dim px-3.5 py-2.5 text-left transition-colors hover:border-chili"
      >
        <span className="font-ticket text-sm font-bold tracking-wide text-ink">{offer.code}</span>
        {copied ? (
          <HiCheck className="h-4 w-4 text-basil" />
        ) : (
          <HiOutlineClipboardCopy className="h-4 w-4 text-muted" />
        )}
      </button>
    </motion.div>
  );
}

export default function OffersSection() {
  return (
    <div>
      <SectionHeading
        eyebrow="Save more"
        title="Offers & discounts"
        subtitle="Stack a code at checkout — no minimum-order tricks, no fine-print traps."
      />

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        className="grid grid-cols-1 gap-6 sm:grid-cols-3"
      >
        {OFFERS.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </motion.div>
    </div>
  );
}
