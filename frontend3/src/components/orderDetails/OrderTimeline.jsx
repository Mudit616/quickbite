import { motion } from "framer-motion";
import { HiCheck, HiX } from "react-icons/hi";
import { ORDER_STATUS } from "../../constants/orderStatus";
import { formatOrderDateTime } from "../../utils/orderHelpers";

/**
 * OrderTimeline — vertical stepper built from order.timeline (see
 * utils/orderHelpers.buildTimeline). Completed steps get a filled
 * chili dot + check, the active step pulses, upcoming steps stay
 * hollow. Cancelled orders render a 2-step branch (placed -> cancelled).
 */
export default function OrderTimeline({ timeline }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <h2 className="font-display text-lg font-semibold text-ink">Order Status</h2>

      <ol className="mt-5 space-y-0">
        {timeline.map((step, i) => {
          const isLast = i === timeline.length - 1;
          const isCancelled = step.status === ORDER_STATUS.CANCELLED;

          return (
            <li key={step.status} className="relative flex gap-4 pb-8 last:pb-0">
              {!isLast && (
                <span
                  className={`absolute left-[15px] top-8 h-full w-0.5 ${
                    step.done ? "bg-basil" : "bg-line"
                  }`}
                  aria-hidden="true"
                />
              )}

              <span
                className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${
                  isCancelled && step.done
                    ? "border-chili bg-chili text-paper"
                    : step.done
                      ? "border-basil bg-basil text-paper"
                      : "border-line bg-paper text-muted"
                }`}
              >
                {step.done ? (
                  isCancelled ? <HiX className="h-4 w-4" /> : <HiCheck className="h-4 w-4" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-current" />
                )}
                {step.active && (
                  <motion.span
                    className="absolute inset-0 rounded-full border-2 border-basil"
                    animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
              </span>

              <div className="min-w-0 pt-0.5">
                <p className={`text-sm font-semibold ${step.done ? "text-ink" : "text-muted"}`}>{step.label}</p>
                <p className="mt-0.5 text-xs text-muted">{step.description}</p>
                {step.time && <p className="mt-0.5 text-xs text-muted">{formatOrderDateTime(step.time)}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
