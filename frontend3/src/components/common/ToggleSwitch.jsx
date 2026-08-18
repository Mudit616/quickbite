/**
 * ToggleSwitch — small controlled on/off switch.
 * Props: checked, onChange(next: boolean), label
 *
 * Geometry: track 44x24 (w-11 h-6), thumb 20x20 (h-5 w-5), pinned 2px in
 * from the track's left and top edges, travelling 44 - 20 - 2 - 2 = 20px
 * (translate-x-5) so the gutter is an even 2px at both ends.
 *
 * The thumb is explicitly anchored with `left-0.5 top-0.5`. It previously
 * had `top-0.5` but no horizontal anchor, and an absolutely-positioned
 * element with `left: auto` is laid out at its *static* position — where
 * it would have sat inline. A <button>'s UA `text-align: center` put that
 * at the middle of the track, so the thumb rendered off-centre when off
 * and slid past the track's right edge when on (ending at 32-52px on a
 * 44px track), which is what made the green track look like it was
 * overflowing. Anchoring the thumb makes the two translate values mean
 * what they say, and fixes every toggle built on this component at once.
 */
export default function ToggleSwitch({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      {label && <span className="text-sm font-medium text-ink-soft">{label}</span>}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || undefined}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full align-middle transition-colors duration-200 ${
          checked ? "bg-basil" : "bg-line"
        }`}
      >
        <span
          className={`pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow-soft transition-transform duration-200 ease-out ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </label>
  );
}
