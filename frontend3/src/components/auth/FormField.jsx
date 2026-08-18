import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineEye, HiOutlineEyeOff, HiOutlineExclamationCircle } from "react-icons/hi";

/**
 * FormField
 * Reusable auth input: icon, floating-ish label, inline validation error,
 * and an optional password visibility toggle. Every auth page (Login,
 * Register, Forgot/Reset Password) is built from this one component so
 * spacing, focus rings, and error styling stay identical everywhere.
 *
 * Props:
 *  - label, name, type, value, onChange, onBlur
 *  - icon: component (react-icons)
 *  - error: string | undefined — shown below the field when present
 *  - isPassword: bool — adds a show/hide toggle, overrides `type`
 *  - autoComplete, placeholder
 */
export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  icon: Icon,
  error,
  isPassword = false,
  autoComplete,
  placeholder,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const resolvedType = isPassword ? (visible ? "text" : "password") : type;

  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-soft">
        {label}
      </label>

      <div
        className={`group flex items-center gap-2.5 rounded-2xl border bg-paper/60 px-4 py-3 backdrop-blur-sm transition-all duration-200 focus-within:bg-paper focus-within:shadow-soft ${
          error
            ? "border-chili/60 focus-within:border-chili"
            : "border-white/40 focus-within:border-chili/50"
        }`}
      >
        {Icon && <Icon className="h-4.5 w-4.5 shrink-0 text-muted transition-colors group-focus-within:text-chili" />}
        <input
          id={id}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="shrink-0 text-muted transition-colors hover:text-ink"
          >
            {visible ? <HiOutlineEyeOff className="h-4.5 w-4.5" /> : <HiOutlineEye className="h-4.5 w-4.5" />}
          </button>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-1.5 flex items-center gap-1 text-xs font-medium text-chili"
          >
            <HiOutlineExclamationCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
