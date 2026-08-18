/**
 * IconButton — small circular action button (favorite, share, back...).
 * Props: icon (component), active (bool, tints icon chili when true),
 * label (aria-label, required), tone ('light'|'dark'), size ('sm'|'md')
 */
export default function IconButton({
  icon: Icon,
  active = false,
  label,
  tone = "light",
  size = "md",
  onClick,
  className = "",
}) {
  const sizeClasses = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconSize = size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5";

  const toneClasses =
    tone === "dark"
      ? "bg-ink/40 text-paper backdrop-blur hover:bg-ink/60"
      : "bg-paper/90 text-ink-soft backdrop-blur hover:bg-paper";

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`grid shrink-0 place-items-center rounded-full shadow-soft transition-all duration-200 hover:scale-105 active:scale-95 ${sizeClasses} ${toneClasses} ${className}`}
    >
      <Icon className={`${iconSize} ${active ? "fill-chili text-chili" : ""}`} />
    </button>
  );
}
