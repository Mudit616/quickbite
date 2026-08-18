import { useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineMail, HiCheck } from "react-icons/hi";
import { fadeUp } from "../../utils/motionVariants";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className="relative overflow-hidden rounded-[2rem] bg-chili px-6 py-14 text-center text-paper sm:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-paper/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-paper/10"
      />

      <span className="font-ticket text-xs uppercase tracking-widest text-paper/70">
        Stay in the loop
      </span>
      <h2 className="mx-auto mt-2 max-w-xl font-display text-3xl font-semibold sm:text-4xl">
        Get offers before everyone else
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-paper/75">
        One email a week — new restaurants, limited-time codes, nothing else.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
      >
        <div className="flex flex-1 items-center gap-2 rounded-full bg-paper px-4 py-3">
          <HiOutlineMail className="h-4 w-4 shrink-0 text-muted" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={submitted}
          className="shrink-0 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper transition-transform hover:scale-[1.03] disabled:opacity-70"
        >
          {submitted ? (
            <span className="inline-flex items-center gap-1.5">
              <HiCheck className="h-4 w-4" /> Subscribed
            </span>
          ) : (
            "Subscribe"
          )}
        </button>
      </form>
    </motion.div>
  );
}
