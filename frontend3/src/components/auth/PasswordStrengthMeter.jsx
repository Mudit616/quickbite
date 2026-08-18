import { motion } from "framer-motion";

/**
 * PasswordStrengthMeter
 * Lightweight heuristic (length + character variety) — purely a UX nudge
 * for the Register form, not a real strength algorithm.
 */
function scorePassword(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

const LEVELS = [
  { label: "Very weak", color: "bg-chili" },
  { label: "Weak", color: "bg-chili" },
  { label: "Fair", color: "bg-mango" },
  { label: "Good", color: "bg-mango-dark" },
  { label: "Strong", color: "bg-basil" },
];

export default function PasswordStrengthMeter({ password }) {
  if (!password) return null;
  const score = scorePassword(password);
  const level = LEVELS[score];

  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: i < score ? 1 : 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              style={{ transformOrigin: "left" }}
              className={`h-full ${level.color}`}
            />
          </div>
        ))}
      </div>
      <p className="mt-1 text-xs font-medium text-muted">{level.label}</p>
    </div>
  );
}
