import { useState } from "react";
import { motion } from "framer-motion";
import {
  HiChevronDown,
  HiOutlineShieldCheck,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineChatAlt2,
} from "react-icons/hi";
import SectionHeading from "../common/SectionHeading";
import { fadeUp, staggerContainer } from "../../utils/motionVariants";

const FAQS = [
  {
    q: "How long does delivery usually take?",
    a: "Most orders arrive in 25–35 minutes, depending on your kitchen's distance and how busy it is right now. You'll see a live estimate before you check out, and real-time tracking once your order is placed.",
  },
  {
    q: "Can I change or cancel my order after placing it?",
    a: "You can cancel from Orders while it's still in the \"placed\" stage, before the kitchen starts preparing it. Once preparation begins, changes aren't possible — contact support below and we'll do what we can.",
  },
  {
    q: "What if an item is missing or wrong?",
    a: "Open the order in your Orders page and use \"Report an issue\", or reach the contact options below. We'll sort out a refund or redelivery for anything that arrived wrong, damaged, or missing.",
  },
  {
    q: "How do I pay, and is it secure?",
    a: "Cards, UPI, and cash on delivery are all supported at checkout. Card and UPI payments are processed through encrypted, PCI-compliant channels — QuickBite never stores your full card number.",
  },
  {
    q: "How do I add or remove a delivery address?",
    a: "Manage every saved address — add, edit, delete, or set a default — from your Profile page, or add a new one directly at checkout.",
  },
];

function FaqItem({ item, open, onToggle }) {
  return (
    <div className="rounded-2xl border border-line bg-paper">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="font-display text-sm font-semibold text-ink sm:text-base">{item.q}</span>
        <HiChevronDown
          className={`h-5 w-5 shrink-0 text-chili transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden px-5 pb-4 text-sm text-muted"
        >
          {item.a}
        </motion.div>
      )}
    </div>
  );
}

export default function HelpSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div>
      <SectionHeading
        eyebrow="We're here to help"
        title="Help centre"
        subtitle="Answers to common questions, our safety commitments, and every way to reach us."
        align="center"
      />

      {/* FAQ */}
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQS.map((item, i) => (
          <FaqItem key={item.q} item={item} open={openIndex === i} onToggle={() => setOpenIndex(openIndex === i ? -1 : i)} />
        ))}
      </div>

      {/* Safety */}
      <div id="safety" className="mx-auto mt-14 max-w-3xl scroll-mt-24">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="rounded-2xl border border-line bg-paper-dim/60 p-6 sm:p-8"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-basil/15 text-basil-dark">
            <HiOutlineShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">Safety at QuickBite</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>• Every partner kitchen is verified before it goes live, and hygiene ratings are reviewed regularly.</li>
            <li>• Payments run through encrypted, PCI-compliant channels — your card details are never stored on our servers.</li>
            <li>• Live order tracking and a direct line to your delivery partner for every active order.</li>
            <li>• Report any safety concern below and our team responds within 24 hours.</li>
          </ul>
        </motion.div>
      </div>

      {/* Contact */}
      <div id="contact" className="mx-auto mt-8 max-w-3xl scroll-mt-24">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <ContactCard icon={HiOutlineChatAlt2} label="Live chat" value="Available 8am – midnight" href="mailto:support@quickbite.example" />
          <ContactCard icon={HiOutlineMail} label="Email us" value="support@quickbite.example" href="mailto:support@quickbite.example" />
          <ContactCard icon={HiOutlinePhone} label="Call us" value="+91 11 4567 8900" href="tel:+911145678900" />
        </motion.div>
      </div>
    </div>
  );
}

function ContactCard({ icon: Icon, label, value, href }) {
  return (
    <motion.a
      variants={fadeUp}
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-4 transition-colors hover:border-chili"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-chili/10 text-chili">
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <p className="truncate text-sm font-semibold text-ink">{value}</p>
      </div>
    </motion.a>
  );
}
