import { HiHome, HiOfficeBuilding, HiLocationMarker, HiCheckCircle, HiOutlinePencil, HiOutlineTrash, HiOutlineStar } from "react-icons/hi";

const TYPE_ICON = {
  home: HiHome,
  work: HiOfficeBuilding,
  other: HiLocationMarker,
};

/**
 * AddressCard — one saved address, selectable as a radio card, with
 * edit / delete / set-default actions along the bottom. Action clicks
 * stop propagation so they don't also trigger onSelect.
 * Props: address, selected (bool), onSelect(), onEdit(), onDelete(), onSetDefault()
 */
export default function AddressCard({ address, selected, onSelect, onEdit, onDelete, onSetDefault }) {
  const Icon = TYPE_ICON[address.type] || HiLocationMarker;

  const stop = (fn) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  return (
    <div
      className={`relative w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
        selected ? "border-chili bg-chili/5 shadow-soft" : "border-line bg-paper hover:border-chili/40"
      }`}
    >
      <button type="button" onClick={onSelect} aria-pressed={selected} className="flex w-full items-start gap-3">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
            selected ? "bg-chili text-paper" : "bg-paper-dim text-ink-soft"
          }`}
        >
          <Icon className="h-4.5 w-4.5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-ink">{address.label}</span>
            {address.isDefault && (
              <span className="rounded-full bg-basil/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-basil-dark">
                Default
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-sm text-ink-soft">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ""}
          </p>
          <p className="truncate text-xs text-muted">
            {address.city}, {address.state} {address.pincode}
          </p>
          <p className="mt-0.5 text-xs text-muted">{address.phone}</p>
        </div>

        {selected && <HiCheckCircle className="h-5 w-5 shrink-0 text-chili" />}
      </button>

      <div className="mt-3 flex items-center gap-3 border-t border-dashed border-line pt-2.5 text-xs font-medium">
        {onEdit && (
          <button
            type="button"
            onClick={stop(onEdit)}
            className="inline-flex items-center gap-1 text-ink-soft transition-colors hover:text-chili"
          >
            <HiOutlinePencil className="h-3.5 w-3.5" />
            Edit
          </button>
        )}
        {onSetDefault && !address.isDefault && (
          <button
            type="button"
            onClick={stop(onSetDefault)}
            className="inline-flex items-center gap-1 text-ink-soft transition-colors hover:text-chili"
          >
            <HiOutlineStar className="h-3.5 w-3.5" />
            Set Default
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={stop(onDelete)}
            className="ml-auto inline-flex items-center gap-1 text-ink-soft transition-colors hover:text-chili"
          >
            <HiOutlineTrash className="h-3.5 w-3.5" />
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
