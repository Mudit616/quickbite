import { useEffect, useState } from "react";
import { HiHome, HiOfficeBuilding, HiLocationMarker } from "react-icons/hi";
import Modal from "../common/Modal";
import Button from "../common/Button";
import ToggleSwitch from "../common/ToggleSwitch";

const TYPES = [
  { id: "home", label: "Home", icon: HiHome },
  { id: "work", label: "Work", icon: HiOfficeBuilding },
  { id: "other", label: "Other", icon: HiLocationMarker },
];

const EMPTY_FORM = { type: "home", line1: "", line2: "", city: "", state: "", pincode: "", phone: "", isDefault: false };

// India-specific mobile number: exactly 10 digits, no letters. Mirrors
// the backend's normalizePhone()/PHONE_REGEX (address.service.js /
// address.validator.js) exactly, so what passes here is guaranteed to
// pass there too — this only strips a leading +91/91/0 the user might
// type; it never rejects a plain 10-digit entry which is already what
// gets stored.
function normalizePhone(phone) {
  const digitsOnly = (phone || "").replace(/\D/g, "");
  if (digitsOnly.length === 10) return digitsOnly;
  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) return digitsOnly.slice(2);
  if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) return digitsOnly.slice(1);
  return digitsOnly;
}

/**
 * AddAddressModal — add or edit a delivery address.
 * Props: open, onClose(), onSave(addressData), address (optional — when
 * present the form is prefilled and the modal behaves as an edit form;
 * omit for "add new").
 */
export default function AddAddressModal({ open, onClose, onSave, address = null }) {
  const isEditing = Boolean(address);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Re-seed the form whenever the modal opens — either from the
  // address being edited, or a clean slate for "add new".
  useEffect(() => {
    if (!open) return;
    if (address) {
      setForm({
        type: address.type || "home",
        line1: address.line1 || "",
        line2: address.line2 || "",
        city: address.city || "",
        state: address.state || "",
        pincode: address.pincode || "",
        phone: address.phone || "",
        isDefault: Boolean(address.isDefault),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, address]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const validate = () => {
    const next = {};
    if (!form.line1.trim()) next.line1 = "Address line is required.";
    if (!form.city.trim()) next.city = "City is required.";
    if (!form.state.trim()) next.state = "State is required.";
    if (!/^\d{6}$/.test(form.pincode.trim())) next.pincode = "Enter a valid 6-digit pincode.";
    if (!/^[0-9]{10}$/.test(normalizePhone(form.phone))) next.phone = "Enter a valid 10-digit mobile number.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, label: TYPES.find((t) => t.id === form.type)?.label || "Address" });
  };

  const handleClose = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={isEditing ? "Edit Address" : "Add New Address"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2">
          {TYPES.map((t) => {
            const Icon = t.icon;
            const active = form.type === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => update("type", t.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  active ? "border-chili bg-chili/5 text-chili" : "border-line text-ink-soft hover:border-chili/40"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <Field label="Address Line 1 (House no., street)" value={form.line1} onChange={(v) => update("line1", v)} error={errors.line1} placeholder="402, Willow Residency" />
        <Field label="Address Line 2 (optional)" value={form.line2} onChange={(v) => update("line2", v)} placeholder="Landmark, area" />

        <div className="grid grid-cols-2 gap-3">
          <Field label="City" value={form.city} onChange={(v) => update("city", v)} error={errors.city} placeholder="Bengaluru" />
          <Field label="State" value={form.state} onChange={(v) => update("state", v)} error={errors.state} placeholder="Karnataka" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Pincode" value={form.pincode} onChange={(v) => update("pincode", v.replace(/\D/g, "").slice(0, 6))} error={errors.pincode} placeholder="560038" type="tel" inputMode="numeric" />
          <Field
            label="Phone"
            value={form.phone}
            onChange={(v) => update("phone", v.replace(/\D/g, "").slice(0, 10))}
            error={errors.phone}
            placeholder="9876543210"
            type="tel"
            inputMode="numeric"
            maxLength={10}
          />
        </div>

        <div className="rounded-xl border border-line bg-paper-dim/60 px-3.5 py-3">
          <ToggleSwitch
            checked={form.isDefault}
            onChange={(v) => update("isDefault", v)}
            label="Set as default address"
          />
        </div>

        <Button type="submit" variant="primary" size="md" className="w-full">
          {isEditing ? "Save Changes" : "Save Address"}
        </Button>
      </form>
    </Modal>
  );
}

function Field({ label, value, onChange, error, placeholder, type = "text", inputMode, maxLength }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</label>
      <input
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-xl border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none ${
          error ? "border-chili" : "border-line focus:border-chili/50"
        }`}
      />
      {error && <p className="mt-1 text-xs font-medium text-chili">{error}</p>}
    </div>
  );
}
