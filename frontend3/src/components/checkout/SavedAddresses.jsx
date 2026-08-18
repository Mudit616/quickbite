import { HiOutlinePlus, HiOutlineLocationMarker } from "react-icons/hi";
import AddressCard from "./AddressCard";

/**
 * SavedAddresses — "Delivery Address" checkout section. Renders every
 * saved address as a selectable AddressCard (with edit/delete/set-default
 * actions) plus an "Add new address" tile that opens AddAddressModal
 * (owned by the Checkout page so the new address can be auto-selected
 * on save).
 * Props: addresses, selectedId, onSelect(id), onAddNew(), onEdit(address),
 * onDelete(id), onSetDefault(id)
 */
export default function SavedAddresses({ addresses, selectedId, onSelect, onAddNew, onEdit, onDelete, onSetDefault }) {
  return (
    <section className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <div className="flex items-center gap-2">
        <HiOutlineLocationMarker className="h-5 w-5 text-chili" />
        <h2 className="font-display text-lg font-semibold text-ink">Delivery Address</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {addresses.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            selected={address.id === selectedId}
            onSelect={() => onSelect(address.id)}
            onEdit={onEdit ? () => onEdit(address) : undefined}
            onDelete={onDelete ? () => onDelete(address.id) : undefined}
            onSetDefault={onSetDefault ? () => onSetDefault(address.id) : undefined}
          />
        ))}

        <button
          type="button"
          onClick={onAddNew}
          className="flex min-h-[104px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-sm font-medium text-muted transition-colors hover:border-chili hover:text-chili"
        >
          <HiOutlinePlus className="h-4.5 w-4.5" />
          Add new address
        </button>
      </div>
    </section>
  );
}
