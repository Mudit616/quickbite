import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiChevronLeft } from "react-icons/hi";
import { useCart } from "../hooks/useCart";
import { useOrders } from "../hooks/useOrders";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import * as orderService from "../services/order.service";
import { loadRazorpayScript } from "../utils/loadRazorpayScript";
import SavedAddresses from "../components/checkout/SavedAddresses";
import AddAddressModal from "../components/checkout/AddAddressModal";
import PaymentMethodSelector from "../components/checkout/PaymentMethodSelector";
import DeliveryInstructions from "../components/checkout/DeliveryInstructions";
import EstimatedDeliveryTime from "../components/checkout/EstimatedDeliveryTime";
import CheckoutOrderSummary from "../components/checkout/CheckoutOrderSummary";
import EmptyCart from "../components/cart/EmptyCart";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

/**
 * Checkout — assembles delivery address, payment method, instructions,
 * ETA, and the bill into one flow. Placing an order calls POST /orders
 * (order.service.js#createOrder) with just { addressId, paymentMethod,
 * instructions } — the backend builds the order from the caller's
 * persisted cart (items/pricing/coupon), so nothing about the cart
 * itself is sent from here. On success the backend has already cleared
 * the cart server-side; CartContext is refetched to reflect that
 * before routing to /order-success/:orderId.
 */
export default function Checkout() {
  const navigate = useNavigate();
  const cart = useCart();
  const { restaurant, lines, isLoading: cartLoading } = cart;
  const { addresses, addressesLoading, addAddress, updateAddressById, removeAddress, setDefaultAddress, placeOrder } = useOrders();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentValid, setPaymentValid] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // Addresses load asynchronously now (GET /users/me/addresses), so the
  // default/first address is picked once they arrive rather than at
  // mount — same "select default address" behavior the mock had, just
  // deferred until there's data to select from.
  useEffect(() => {
    if (selectedAddressId || addresses.length === 0) return;
    setSelectedAddressId(addresses.find((a) => a.isDefault)?.id || addresses[0].id);
  }, [addresses, selectedAddressId]);

  // Cash on Delivery has no form fields to validate — always ready.
  useEffect(() => {
    if (paymentMethod === "cod") setPaymentValid(true);
  }, [paymentMethod]);

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <CheckoutLoadingState />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <EmptyCart />
      </div>
    );
  }

  const handleSaveAddress = async (addressData) => {
    try {
      if (editingAddress) {
        await updateAddressById(editingAddress.id, addressData);
        showToast("Address updated");
      } else {
        const saved = await addAddress(addressData);
        setSelectedAddressId(saved.id);
        showToast("Address saved");
      }
      setAddressModalOpen(false);
      setEditingAddress(null);
    } catch (err) {
      showToast(err.message || "Couldn't save that address.", "error");
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setAddressModalOpen(true);
  };

  const handleAddNewAddress = () => {
    setEditingAddress(null);
    setAddressModalOpen(true);
  };

  const handleCloseAddressModal = () => {
    setAddressModalOpen(false);
    setEditingAddress(null);
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Remove this address?")) return;
    try {
      await removeAddress(id);
      if (selectedAddressId === id) setSelectedAddressId(null);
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

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || null;
  const canPlaceOrder = Boolean(selectedAddress) && paymentValid && lines.length > 0;

  // The cod/card/upi path — unchanged from before Razorpay existed.
  // POST /orders builds the order straight from the caller's cart, no
  // separate payment step, exactly as it always has.
  const placeNonRazorpayOrder = async () => {
    const order = await placeOrder({
      addressId: selectedAddress.id,
      paymentMethod,
      instructions,
    });
    // The backend already cleared the cart as part of placing the
    // order (order.service.js#placeOrderFromCart) — refetch here so
    // CartContext's local state (badge count, drawer, etc.) matches
    // rather than staying stale until the next mutation.
    await cart.clearCart().catch(() => {});
    navigate(`/order-success/${order.id}`);
  };

  // The Razorpay path: create a Razorpay order sized to the cart
  // (server computes the amount), open the Checkout widget, and only
  // on a signed success callback ask the backend to verify + place the
  // QuickBite order. No QuickBite order exists at all until that
  // verification succeeds — a cancelled or failed payment just leaves
  // the cart untouched and the user back on this page.
  const placeRazorpayOrder = async () => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      showToast("Couldn't load Razorpay. Check your connection and try again.", "error");
      setPlacing(false);
      return;
    }

    let razorpayOrder;
    try {
      razorpayOrder = await orderService.createRazorpayOrder();
    } catch (err) {
      showToast(err.message || "Couldn't start payment. Please try again.", "error");
      setPlacing(false);
      return;
    }

    const razorpay = new window.Razorpay({
      key: razorpayOrder.keyId,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      order_id: razorpayOrder.razorpayOrderId,
      name: "QuickBite",
      description: restaurant ? `Order from ${restaurant.name}` : "QuickBite order",
      prefill: { name: user?.name || "", email: user?.email || "" },
      theme: { color: "#e0483e" },
      // Fires only when the widget itself reports a completed payment
      // (right before Razorpay hands back a signed response) — the
      // order is NOT placed here; this only forwards that response to
      // the backend for real, server-side verification.
      handler: async (response) => {
        try {
          const order = await orderService.verifyRazorpayPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            addressId: selectedAddress.id,
            instructions,
          });
          await cart.clearCart().catch(() => {});
          navigate(`/order-success/${order.id}`);
        } catch (err) {
          showToast(err.message || "Payment succeeded but verification failed. Contact support with your payment id.", "error");
          setPlacing(false);
        }
      },
      // User closed the widget without paying (cancel) — no order was
      // ever created, nothing to undo.
      modal: {
        ondismiss: () => {
          setPlacing(false);
        },
      },
    });

    // A failed payment attempt (declined card, etc.) — Razorpay keeps
    // the widget open for retry, so just surface the reason; the user
    // stays on this page and can try again or switch payment method.
    razorpay.on("payment.failed", (response) => {
      showToast(response.error?.description || "Payment failed. Please try again.", "error");
    });

    razorpay.open();
  };

  const handlePlaceOrder = async () => {
    if (!canPlaceOrder || placing) return;
    setPlacing(true);
    try {
      if (paymentMethod === "razorpay") {
        await placeRazorpayOrder();
      } else {
        await placeNonRazorpayOrder();
      }
    } catch (err) {
      showToast(err.message || "Couldn't place your order. Please try again.", "error");
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link to="/cart" className="inline-flex items-center gap-1 text-sm text-muted hover:text-chili">
          <HiChevronLeft className="h-4 w-4" />
          Back to cart
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">Checkout</h1>
        {restaurant && <p className="mt-1 text-sm text-muted">Ordering from {restaurant.name}</p>}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          animate="show"
          className="space-y-5 lg:col-span-2"
        >
          <motion.div variants={fadeUp}>
            <SavedAddresses
              addresses={addresses}
              selectedId={selectedAddressId}
              onSelect={setSelectedAddressId}
              onAddNew={handleAddNewAddress}
              onEdit={handleEditAddress}
              onDelete={handleDeleteAddress}
              onSetDefault={handleSetDefaultAddress}
            />
            {addressesLoading && addresses.length === 0 && (
              <p className="mt-2 text-xs text-muted">Loading saved addresses…</p>
            )}
          </motion.div>

          <motion.div variants={fadeUp}>
            <EstimatedDeliveryTime deliveryTime={restaurant?.deliveryTime ?? 30} />
          </motion.div>

          <motion.div variants={fadeUp}>
            <PaymentMethodSelector
              selected={paymentMethod}
              onSelect={setPaymentMethod}
              onValidityChange={setPaymentValid}
            />
          </motion.div>

          <motion.div variants={fadeUp}>
            <DeliveryInstructions value={instructions} onChange={setInstructions} />
          </motion.div>
        </motion.div>

        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-24">
            <CheckoutOrderSummary canPlaceOrder={canPlaceOrder} placing={placing} onPlaceOrder={handlePlaceOrder} />
          </div>
        </div>
      </div>

      <AddAddressModal
        open={addressModalOpen}
        onClose={handleCloseAddressModal}
        onSave={handleSaveAddress}
        address={editingAddress}
      />
    </div>
  );
}

// Mirrors Cart.jsx's LoadingState so the checkout skeleton matches the
// cart page's loading treatment while GET /cart is still in flight.
function CheckoutLoadingState() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="h-40 animate-pulse rounded-2xl border border-line bg-paper-dim" />
        <div className="h-24 animate-pulse rounded-2xl border border-line bg-paper-dim" />
        <div className="h-32 animate-pulse rounded-2xl border border-line bg-paper-dim" />
        <div className="h-28 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      </div>
      <div className="lg:col-span-1">
        <div className="h-80 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      </div>
    </div>
  );
}
