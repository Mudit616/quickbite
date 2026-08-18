import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineLocationMarker,
  HiOutlineClock,
  HiOutlinePhone,
  HiOutlineTag,
  HiChevronDown,
} from "react-icons/hi";

/**
 * RestaurantInfoBar
 * Collapsed by default to a single "Restaurant info" summary row so the
 * menu stays the visual focus; expands into description / address /
 * hours / contact / offers on click. Height-animated with Framer Motion.
 */
export default function RestaurantInfoBar({ extras }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-paper-dim/60">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <span className="flex items-center gap-2 text-sm font-medium text-ink">
            <HiOutlineLocationMarker className="h-4.5 w-4.5 text-chili" />
            {extras.address}
          </span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <HiChevronDown className="h-5 w-5 shrink-0 text-ink-soft" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-4 border-t border-line px-5 py-5">
                <p className="text-sm leading-relaxed text-ink-soft">{extras.description}</p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow icon={HiOutlineClock} label="Opening hours" value={extras.hoursLabel} />
                  <InfoRow icon={HiOutlinePhone} label="Contact" value={extras.contact} />
                </div>

                {extras.offers?.length > 0 && (
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                      <HiOutlineTag className="h-4 w-4 text-mango" />
                      Offers
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {extras.offers.map((offer) => (
                        <li
                          key={offer}
                          className="rounded-full bg-mango/15 px-3 py-1.5 text-xs font-medium text-mango-dark"
                        >
                          {offer}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-chili">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-medium text-ink">{value}</p>
      </div>
    </div>
  );
}
