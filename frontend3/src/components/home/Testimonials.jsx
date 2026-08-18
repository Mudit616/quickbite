import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiStar } from "react-icons/hi";
import { FaQuoteLeft } from "react-icons/fa";
import SectionHeading from "../common/SectionHeading";
import { TESTIMONIALS } from "../../constants/mockData";

export default function Testimonials() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const testimonial = TESTIMONIALS[index];

  return (
    <div>
      <SectionHeading eyebrow="Loved by regulars" title="What people are saying" align="center" />

      <div className="relative mx-auto max-w-2xl">
        <FaQuoteLeft className="mx-auto h-8 w-8 text-chili/20" />

        <AnimatePresence mode="wait">
          <motion.div
            key={testimonial.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <p className="mt-4 font-display text-xl leading-relaxed text-ink sm:text-2xl">
              "{testimonial.quote}"
            </p>

            <div className="mt-6 flex items-center justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <HiStar
                  key={i}
                  className={`h-4 w-4 ${i < testimonial.rating ? "text-mango" : "text-line"}`}
                />
              ))}
            </div>

            <div className="mt-4 flex items-center justify-center gap-3">
              <img
                src={testimonial.avatar}
                alt={testimonial.name}
                className="h-11 w-11 rounded-full object-cover"
                loading="lazy" decoding="async"
              />
              <div className="text-left">
                <p className="font-semibold text-ink">{testimonial.name}</p>
                <p className="text-xs text-muted">{testimonial.role}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex justify-center gap-2">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.id}
              aria-label={`Show testimonial from ${t.name}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-6 bg-chili" : "w-2 bg-line"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
