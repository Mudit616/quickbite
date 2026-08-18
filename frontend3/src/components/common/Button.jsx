const VARIANTS = {
  primary: "bg-chili text-paper hover:bg-chili-dark shadow-soft",
  dark: "bg-ink text-paper hover:bg-ink/90",
  outline: "border border-ink/15 text-ink hover:border-chili hover:text-chili bg-transparent",
  ghost: "text-ink-soft hover:text-chili",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-7 py-3.5 text-base",
};

/**
 * Button
 * Polymorphic-ish button: renders <button> by default, or wraps
 * children as-is when `as="span"` is passed (rare, for custom triggers).
 *
 * Props: variant ('primary'|'dark'|'outline'|'ghost'), size ('sm'|'md'|'lg')
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
