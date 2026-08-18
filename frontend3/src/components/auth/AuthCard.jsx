import { Link } from "react-router-dom";
import { motion } from "framer-motion";

/**
 * AuthCard
 * Shared shell for Login / Register / Forgot / Reset pages: full-height
 * warm gradient backdrop with soft blurred color blobs (the glassmorphism
 * surface needs something colorful behind it to actually read as glass),
 * a frosted card, and the QuickBite mark linking home. Each page supplies
 * its own heading, copy, and form as children.
 */
export default function AuthCard({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      {/* Ambient background: warm gradient + blurred blobs in brand colors */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-paper via-paper-dim to-paper" />
      <div className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-chili/25 blur-[100px]" />
      <div className="absolute -right-20 top-1/3 -z-10 h-72 w-72 rounded-full bg-mango/30 blur-[100px]" />
      <div className="absolute bottom-[-6rem] left-1/3 -z-10 h-72 w-72 rounded-full bg-basil/20 blur-[110px]" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl border border-white/50 bg-white/30 p-7 shadow-lift backdrop-blur-2xl sm:p-9">
          <Link to="/" className="mb-6 flex items-center justify-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-chili text-paper shadow-soft">
              <span className="font-display text-lg">Q</span>
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-ink">QuickBite</span>
          </Link>

          <div className="mb-7 text-center">
            {eyebrow && (
              <span className="mb-2 inline-block font-ticket text-[11px] uppercase tracking-[0.2em] text-chili">
                {eyebrow}
              </span>
            )}
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-[26px]">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-ink-soft">{subtitle}</p>}
          </div>

          {children}
        </div>

        {footer && <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>}
      </motion.div>
    </div>
  );
}
