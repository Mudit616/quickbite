import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import * as cartService from "../services/cart.service";
import { AuthContext } from "./AuthContext";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";

/**
 * CartContext
 * Global cart state — now backed by the real QuickBite API (/cart
 * endpoints, cart.service.js) instead of localStorage. The backend owns
 * one cart per user (Cart.js), so every mutation here is a network call
 * that returns the full, freshly-priced cart; that response is always
 * the new source of truth for `lines`/totals rather than something
 * computed client-side, so subtotal/delivery/tax/discount always match
 * what the backend would charge at checkout.
 *
 * Auth-gated: the cart is fetched once the visitor is authenticated
 * (CartProvider sits inside AuthProvider in main.jsx) and reset to
 * empty on logout, since /cart requires a bearer token.
 *
 * Consume via the `useCart()` hook (src/hooks/useCart.js) rather than
 * this context directly, so components don't import React's context API
 * everywhere. The public shape of that hook (restaurant, lines, totals,
 * addToCart, removeItem, updateLineQuantity, increaseQuantity,
 * decreaseQuantity, clearCart, applyCoupon, removeCoupon, drawer
 * controls) is unchanged from the previous mock version — every
 * consuming component keeps working unmodified — the mutation
 * functions are simply async now (they return a Promise that resolves
 * once the backend confirms the change).
 */
export const CartContext = createContext(null);

// The backend (coupon.service.js) is the source of truth for which
// coupons exist and what discount they produce — cart.service.js here
// never re-implements that math. But POST /cart/coupon only ever
// returns the resulting totals + a bare `couponCode` string on the
// cart, never a friendly label or a "type" to branch UI on (e.g. the
// free-delivery strike-through in OrderSummary). This small lookup is
// purely cosmetic — one label/type per one of the backend's three real
// coupons — and never used to decide whether a coupon is valid; that
// decision always comes from the API response.
const COUPON_META = {
  WELCOME50: { label: "50% off up to ₹100", type: "percent" },
  FLAT100: { label: "Flat ₹100 off", type: "flat" },
  FREEDEL: { label: "Free delivery", type: "shipping" },
};

const EMPTY_CART = {
  restaurant: null,
  restaurantId: null,
  lines: [],
  couponCode: null,
  couponApplied: false,
  subtotal: 0,
  deliveryFee: 0,
  taxes: 0,
  discount: 0,
  grandTotal: 0,
};

/**
 * Flattens the UI's { groupId: optionId | optionId[] } selection map
 * into the flat array of option-id strings POST /cart/items and
 * CustomizeModal's callers expect — the backend resolves each id back
 * against the MenuItem's own customization definitions server-side
 * (cart.service.js#resolveSelectedOptions), so the frontend never needs
 * to send more than the raw ids.
 */
function flattenSelectedOptions(selectedOptions) {
  return Object.values(selectedOptions || {})
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter(Boolean);
}

/**
 * Adapts one backend cart line (Cart.js's cartItemSchema — menuItem id,
 * name/image/unitPrice snapshot, quantity, and an already-resolved
 * selectedOptions array with labels + prices) into the { lineId, item,
 * quantity, selectedOptions, unitPrice } shape every cart component
 * reads. `item` is intentionally minimal (id/name/image/price) since
 * the backend doesn't return the MenuItem's full customization
 * definitions on a cart line — display components read the
 * already-resolved `selectedOptions` array instead of re-deriving
 * labels from `item.customizations` (see utils/cartHelpers.js's
 * formatSelectedOptions).
 */
function adaptCartLine(line) {
  return {
    lineId: line.lineId,
    item: { id: line.menuItem, name: line.name, image: line.image, price: line.unitPrice },
    quantity: line.quantity,
    selectedOptions: line.selectedOptions || [],
    unitPrice: line.unitPrice,
  };
}

/** Adapts a full /cart response ({ cart, subtotal, deliveryFee, taxes, discount, grandTotal, ... }) into local state. */
function adaptCartPayload(payload) {
  const cart = payload?.cart;
  if (!cart) return EMPTY_CART;
  return {
    restaurant: cart.restaurant || null,
    restaurantId: cart.restaurant?.id ?? null,
    lines: (cart.items || []).map(adaptCartLine),
    couponCode: cart.couponCode || null,
    // Distinct from couponCode: the backend silently zeroes the discount
    // (without clearing couponCode) once a coupon stops qualifying, so
    // this is the only reliable signal that a coupon is *actually*
    // contributing to the totals right now (cart.service.js#computeCartTotals).
    couponApplied: payload.couponApplied ?? false,
    subtotal: payload.subtotal ?? 0,
    deliveryFee: payload.deliveryFee ?? 0,
    taxes: payload.taxes ?? 0,
    discount: payload.discount ?? 0,
    grandTotal: payload.grandTotal ?? 0,
  };
}

export function CartProvider({ children }) {
  // Read AuthContext directly (rather than the useAuth() hook) purely
  // to tolerate CartProvider ever being mounted without an AuthProvider
  // ancestor in tests/storybook-style usage — main.jsx always nests it
  // inside <AuthProvider>, so in the app itself this is always present.
  const auth = useContext(AuthContext);
  const isAuthenticated = Boolean(auth?.isAuthenticated);

  const [cartState, setCartState] = useState(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  const applyPayload = useCallback((payload) => {
    setCartState(adaptCartPayload(payload));
  }, []);

  // Monotonic counter guarding out-of-order mutation responses: two
  // rapid mutations (e.g. a double-tapped "Add") can have their network
  // responses resolve in the opposite order they were sent. Each
  // mutation grabs a token when it starts; its response is only applied
  // to state if that token is still the latest one issued when the
  // response comes back, so a stale response can no longer silently
  // overwrite a newer one.
  const mutationSeqRef = useRef(0);
  const nextMutationToken = () => (mutationSeqRef.current += 1);
  const applyPayloadIfCurrent = useCallback(
    (token, payload) => {
      if (token === mutationSeqRef.current) applyPayload(payload);
    },
    [applyPayload],
  );

  // ---- Cart-replacement confirmation — bridges addToCart calls that
  // would silently wipe the cart (adding from a different restaurant
  // while the cart already holds items) into a user confirmation
  // instead. `conflict` holds the pending add plus the promise
  // executors addToCart returned to its caller, so confirming/canceling
  // here resolves that original call. ----
  const [conflict, setConflict] = useState(null);

  // Load the cart once a session exists; clear it back to empty on
  // logout (no token -> /cart would 401 anyway, and there's nothing to
  // show for a signed-out visitor).
  useEffect(() => {
    if (!isAuthenticated) {
      setCartState(EMPTY_CART);
      setIsLoading(false);
      return undefined;
    }

    let cancelled = false;
    setIsLoading(true);
    cartService
      .getCart()
      .then((payload) => {
        if (!cancelled) applyPayload(payload);
      })
      .catch(() => {
        if (!cancelled) setCartState(EMPTY_CART);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, applyPayload]);

  // ---- Mutations — every one hits the backend, then adopts whatever
  // cart it hands back as the new state. `restaurantId`/`unitPrice`
  // arguments are accepted for backward compatibility with existing
  // call sites but are no longer used: the backend derives the
  // restaurant from the menu item and always recomputes price
  // server-side. ----
  const performAddToCart = useCallback(
    async ({ item, quantity = 1, selectedOptions = {} }) => {
      const token = nextMutationToken();
      const optionIds = flattenSelectedOptions(selectedOptions);
      const payload = await cartService.addCartItem({
        menuItemId: item.id,
        quantity,
        selectedOptions: optionIds,
      });
      applyPayloadIfCurrent(token, payload);

      // Best-effort match so the "just added" pulse animation still has
      // a line to target — matches by menu item + option signature
      // rather than guessing a lineId (the backend generates those).
      const signature = optionIds.slice().sort().join("|");
      const matched = (payload.cart.items || []).find((l) => {
        if (String(l.menuItem) !== String(item.id)) return false;
        const lineSig = (l.selectedOptions || [])
          .map((o) => o.optionId)
          .sort()
          .join("|");
        return lineSig === signature;
      });
      if (token === mutationSeqRef.current) setJustAddedId(matched?.lineId ?? null);

      return payload;
    },
    [applyPayloadIfCurrent],
  );

  // addToCart is the public entry point every call site uses. Before
  // hitting the backend (which would silently wipe the cart server-side
  // — see cart.controller.js#addCartItem's wasReset), it checks whether
  // this add would switch the cart to a different restaurant. If so and
  // the cart isn't empty, it parks the call behind a confirmation modal
  // and returns a promise that resolves once the shopper decides —
  // `{ cancelled: true }` if they back out, or the normal cart payload
  // if they confirm.
  const addToCart = useCallback(
    ({ restaurantId, item, quantity = 1, selectedOptions = {} }) => {
      const isDifferentRestaurant =
        restaurantId && cartState.restaurantId && String(restaurantId) !== String(cartState.restaurantId);

      if (isDifferentRestaurant && cartState.lines.length > 0) {
        return new Promise((resolve, reject) => {
          setConflict({ item, quantity, selectedOptions, resolve, reject });
        });
      }

      return performAddToCart({ item, quantity, selectedOptions });
    },
    [cartState.restaurantId, cartState.lines.length, performAddToCart],
  );

  const confirmCartReplace = useCallback(() => {
    if (!conflict) return;
    const { item, quantity, selectedOptions, resolve, reject } = conflict;
    setConflict(null);
    performAddToCart({ item, quantity, selectedOptions }).then(resolve, reject);
  }, [conflict, performAddToCart]);

  const cancelCartReplace = useCallback(() => {
    if (!conflict) return;
    const { resolve } = conflict;
    setConflict(null);
    resolve({ cancelled: true });
  }, [conflict]);

  const removeItem = useCallback(
    async (lineId) => {
      const token = nextMutationToken();
      const payload = await cartService.removeCartItem(lineId);
      applyPayloadIfCurrent(token, payload);
      return payload;
    },
    [applyPayloadIfCurrent],
  );

  const updateLineQuantity = useCallback(
    async (lineId, quantity) => {
      if (quantity <= 0) {
        return removeItem(lineId);
      }
      const token = nextMutationToken();
      setJustAddedId(lineId);
      const payload = await cartService.updateCartItem(lineId, quantity);
      applyPayloadIfCurrent(token, payload);
      return payload;
    },
    [applyPayloadIfCurrent, removeItem],
  );

  const increaseQuantity = useCallback(
    (lineId) => {
      const line = cartState.lines.find((l) => l.lineId === lineId);
      if (line) return updateLineQuantity(lineId, line.quantity + 1);
      return undefined;
    },
    [cartState.lines, updateLineQuantity],
  );

  const decreaseQuantity = useCallback(
    (lineId) => {
      const line = cartState.lines.find((l) => l.lineId === lineId);
      if (line) return updateLineQuantity(lineId, line.quantity - 1);
      return undefined;
    },
    [cartState.lines, updateLineQuantity],
  );

  const clearCart = useCallback(async () => {
    const token = nextMutationToken();
    const payload = await cartService.clearCart();
    applyPayloadIfCurrent(token, payload);
    return payload;
  }, [applyPayloadIfCurrent]);

  // ---- Coupons — real validation via POST/DELETE /cart/coupon. Return
  // shape ({ success, message }) is unchanged so CouponBox's existing
  // handling keeps working. ----
  const applyCoupon = useCallback(
    async (rawCode) => {
      const code = (rawCode || "").trim().toUpperCase();
      if (!code) return { success: false, message: "Enter a coupon code." };
      if (cartState.lines.length === 0) return { success: false, message: "Add items to your cart first." };

      const token = nextMutationToken();
      try {
        const payload = await cartService.applyCoupon(code);
        applyPayloadIfCurrent(token, payload);
        const meta = COUPON_META[code];
        return { success: true, message: payload.message || `${code} applied${meta ? ` — ${meta.label}.` : "."}` };
      } catch (err) {
        return { success: false, message: err.message || `"${code}" isn't a valid coupon.` };
      }
    },
    [applyPayloadIfCurrent, cartState.lines.length],
  );

  const removeCoupon = useCallback(async () => {
    const token = nextMutationToken();
    const payload = await cartService.removeCoupon();
    applyPayloadIfCurrent(token, payload);
    return payload;
  }, [applyPayloadIfCurrent]);

  // ---- Drawer (mini cart) — purely local UI state, unchanged. ----
  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen((v) => !v);

  const value = useMemo(() => {
    // Only treat a coupon as "applied" when the backend actually applied
    // a discount for it this response — not merely when couponCode is
    // still set, since a no-longer-qualifying coupon leaves couponCode
    // in place while silently zeroing the discount.
    const appliedCoupon = cartState.couponCode && cartState.couponApplied
      ? { code: cartState.couponCode, ...(COUPON_META[cartState.couponCode] || { label: cartState.couponCode, type: "flat" }) }
      : null;

    return {
      // state
      restaurantId: cartState.restaurantId,
      restaurant: cartState.restaurant,
      lines: cartState.lines,
      isDrawerOpen,
      justAddedId,
      appliedCoupon,
      isLoading,
      // totals — authoritative from the backend, not recomputed here
      totalItems: cartState.lines.reduce((sum, l) => sum + l.quantity, 0),
      subtotal: cartState.subtotal,
      deliveryFee: cartState.deliveryFee,
      taxes: cartState.taxes,
      discount: cartState.discount,
      grandTotal: cartState.grandTotal,
      // mutations
      addToCart,
      removeItem,
      updateLineQuantity,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      clearJustAdded: () => setJustAddedId(null),
    };
  }, [
    cartState,
    isDrawerOpen,
    justAddedId,
    isLoading,
    addToCart,
    removeItem,
    updateLineQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
  ]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <Modal open={Boolean(conflict)} onClose={cancelCartReplace} title="Start a new cart?" maxWidth="max-w-sm">
        <p className="text-sm text-ink-soft">
          Your cart has items from another restaurant. Adding this item will clear your current cart and start a
          new one.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={cancelCartReplace}>
            Cancel
          </Button>
          <Button variant="primary" className="flex-1" onClick={confirmCartReplace}>
            Start new cart
          </Button>
        </div>
      </Modal>
    </CartContext.Provider>
  );
}
