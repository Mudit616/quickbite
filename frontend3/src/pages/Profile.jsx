import { useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineUser, HiOutlineMail, HiOutlineCalendar, HiOutlineLocationMarker } from "react-icons/hi";
import Section from "../components/common/Section";
import SavedAddresses from "../components/checkout/SavedAddresses";
import AddAddressModal from "../components/checkout/AddAddressModal";
import { useAuth } from "../hooks/useAuth";
import { useOrders } from "../hooks/useOrders";
import { useToast } from "../hooks/useToast";
import { fadeUp } from "../utils/motionVariants";

/**
 * Profile — account details plus the address book. Address
 * add/edit/delete/set-default all go through OrderContext's existing
 * methods (backed by /users/me/addresses) — the same ones Checkout
 * uses — so there's no duplicated backend logic here, just the same
 * SavedAddresses/AddAddressModal wiring reused in a new place.
 */
export default function Profile() {
  const { user } = useAuth();
  const { addresses, addressesLoading, addAddress, updateAddressById, removeAddress, setDefaultAddress } = useOrders();
  const { showToast } = useToast();

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : "—";

  const handleAddNewAddress = () => {
    setEditingAddress(null);
    setAddressModalOpen(true);
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setAddressModalOpen(true);
  };

  const handleCloseAddressModal = () => {
    setAddressModalOpen(false);
    setEditingAddress(null);
  };

  const handleSaveAddress = async (addressData) => {
    try {
      if (editingAddress) {
        await updateAddressById(editingAddress.id, addressData);
        showToast("Address updated");
      } else {
        await addAddress(addressData);
        showToast("Address saved");
      }
      setAddressModalOpen(false);
      setEditingAddress(null);
    } catch (err) {
      showToast(err.message || "Couldn't save that address.", "error");
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Remove this address?")) return;
    try {
      await removeAddress(id);
      showToast("Address removed");
    } catch (err) {
      showToast(err.message || "Couldn't remove that address.", "error");
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      await setDefaultAddress(id);
      showToast("Default address updated");
    } catch (err) {
      showToast(err.message || "Couldn't update the default address.", "error");
    }
  };

  return (
    <Section className="!py-16 max-w-3xl">
      <motion.div variants={fadeUp} initial="hidden" animate="show">
        <h1 className="font-display text-3xl font-semibold text-ink">Your profile</h1>
        <p className="mt-1 text-sm text-muted">Account details from your QuickBite session.</p>

        <div className="mt-8 rounded-3xl border border-line bg-paper-dim/60 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-chili text-xl font-bold text-paper">
              {(user?.name || "QB")
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
            <div>
              <p className="font-display text-xl font-semibold text-ink">{user?.name}</p>
              <p className="text-sm text-muted">{user?.email}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <InfoRow icon={HiOutlineUser} label="Name" value={user?.name} />
            <InfoRow icon={HiOutlineMail} label="Email" value={user?.email} />
            <InfoRow icon={HiOutlineCalendar} label="Member since" value={joined} />
          </div>
        </div>

        <div className="mt-10">
          <div className="flex items-center gap-2">
            <HiOutlineLocationMarker className="h-5 w-5 text-chili" />
            <h2 className="font-display text-xl font-semibold text-ink">Saved addresses</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            Add, edit, delete, or set a default delivery address — used automatically at checkout.
          </p>

          <div className="mt-5">
            {addressesLoading && addresses.length === 0 ? (
              <p className="text-sm text-muted">Loading saved addresses…</p>
            ) : (
              <SavedAddresses
                addresses={addresses}
                selectedId={null}
                onSelect={() => {}}
                onAddNew={handleAddNewAddress}
                onEdit={handleEditAddress}
                onDelete={handleDeleteAddress}
                onSetDefault={handleSetDefaultAddress}
              />
            )}
          </div>
        </div>
      </motion.div>

      <AddAddressModal
        open={addressModalOpen}
        onClose={handleCloseAddressModal}
        onSave={handleSaveAddress}
        address={editingAddress}
      />
    </Section>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-4">
      <Icon className="h-4.5 w-4.5 text-chili" />
      <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
