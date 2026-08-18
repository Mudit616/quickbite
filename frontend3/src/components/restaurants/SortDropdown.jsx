import { useState, useRef, useEffect } from "react";
import { HiOutlineSwitchVertical, HiCheck } from "react-icons/hi";
import { SORT_OPTIONS } from "../../constants/filterOptions";

/**
 * SortDropdown — custom dropdown (not a native <select>) so it can
 * match the design system. Closes on outside click and Escape.
 */
export default function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function handleKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const current = SORT_OPTIONS.find((o) => o.id === value);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-3 text-sm font-medium text-ink-soft shadow-soft hover:border-chili hover:text-chili"
      >
        <HiOutlineSwitchVertical className="h-4 w-4" />
        Sort: <span className="text-ink">{current?.label}</span>
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-paper shadow-lift">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              onClick={() => {
                onChange(option.id);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-ink-soft hover:bg-paper-dim hover:text-ink"
            >
              {option.label}
              {option.id === value && <HiCheck className="h-4 w-4 text-chili" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
