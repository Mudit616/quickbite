import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as userService from "../services/user.service";
import * as orderService from "../services/order.service";
import { AuthContext } from "./AuthContext";
import { buildTimeline } from "../utils/orderHelpers";

/**
 * OrderContext
 * Backed by the real QuickBite API — addresses via /users/me/addresses
 * (address.routes.js) and orders via /orders (order.routes.js). This
 * replaces the previous localStorage mock; the public shape consumers
 * read via useOrders() is kept as close as possible to the old mock so
 * existing components (SavedAddresses, AddressCard, AddAddressModal,
 * OrderCard, OrderDetails*, OrderSuccess*) keep working, with two
 * additions the mock never had: updateAddressById / setDefaultAddress
 * (the backend actually supports edit + default-selection, the mock
 * never did), and async loading flags since every read/write is now a
 * network call.
 *
 * ---- Address field-name adapter ----
 * The backend's public address DTO (address.service.js#toAddressDTO)
 * uses { _id, label, fullName, phone, addressLine1, addressLine2,
 * landmark, city, state, postalCode, country, latitude, longitude,
 * isDefault }. Every existing checkout component (AddressCard,
 * AddAddressModal, SavedAddresses) was built against the old mock's
 * { id, label, type, line1, line2, city, state, pincode, phone,
 * isDefault } shape. adaptAddress()/toAddressPayload() below are the
 * only places that translate between the two, same pattern already
 * used on the backend by address.service.js for its own external vs.
 * internal field names.
 *
 * ---- Order field-name adapter ----
 * The backend's order DTO nests restaurant/address as frozen snapshots
 * (restaurantSnapshot, address: { label, fullAddress, phone }) and has
 * no per-line id or client-computed timeline. adaptOrder() reshapes
 * that into the { id, orderNumber, placedAt, restaurant, items,
 * address, timeline, ... } shape OrderCard/OrderDetails/OrderSuccess
 * already render, reusing the existing buildTimeline() helper (status
 * strings are identical between frontend and backend) so the timeline
 * UI needs no changes.
 */
export const OrderContext = createContext(null);

// ---- Address adapters ----

function adaptAddress(dto) {
  return {
    id: dto._id,
    label: dto.label,
    type: (dto.label || "other").toLowerCase(),
    fullName: dto.fullName,
    line1: dto.addressLine1,
    line2: dto.addressLine2 || "",
    landmark: dto.landmark || "",
    city: dto.city,
    state: dto.state,
    pincode: dto.postalCode,
    country: dto.country,
    phone: dto.phone,
    isDefault: dto.isDefault,
  };
}

// Backend phone rule (PHONE_REGEX in address.validator.js, fed via
// normalizePhone in address.service.js) is a plain 10-digit Indian
// mobile number — AddAddressModal's own input already restricts typed
// phone digits to 10, but this still strips a leading +91/91/0 and any
// stray non-digit characters (e.g. from an existing saved address
// being re-submitted) before sending, so what's transmitted always
// matches what the backend expects.
function sanitizePhone(phone) {
  const digitsOnly = (phone || "").replace(/\D/g, "");
  if (digitsOnly.length === 10) return digitsOnly;
  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) return digitsOnly.slice(2);
  if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) return digitsOnly.slice(1);
  return digitsOnly;
}

/**
 * Maps AddAddressModal's form shape ({ type, line1, line2, city, state,
 * pincode, phone, label, isDefault }) to the backend's create/update
 * contract. `fullName` isn't collected by that form at all (the mock
 * never needed it) — falls back to the signed-in user's name, since
 * the backend requires a non-empty fullName on every address.
 */
function toAddressPayload(form, fallbackFullName) {
  const payload = {};
  if (form.label !== undefined) payload.label = form.label;
  if (form.line1 !== undefined) payload.addressLine1 = form.line1;
  if (form.line2 !== undefined) payload.addressLine2 = form.line2;
  if (form.city !== undefined) payload.city = form.city;
  if (form.state !== undefined) payload.state = form.state;
  if (form.pincode !== undefined) payload.postalCode = form.pincode;
  if (form.phone !== undefined) payload.phone = sanitizePhone(form.phone);
  if (form.isDefault !== undefined) payload.isDefault = form.isDefault;
  if (!("fullName" in form) || !form.fullName) {
    if (fallbackFullName) payload.fullName = fallbackFullName;
  } else {
    payload.fullName = form.fullName;
  }
  return payload;
}

// ---- Order adapters ----

function adaptOrderItem(item, orderId, index) {
  return {
    id: `${orderId}-${index}`,
    menuItemId: item.menuItem,
    name: item.name,
    image: item.image,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    selectedOptions: item.selectedOptions || [],
  };
}

function adaptOrder(dto) {
  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    placedAt: dto.createdAt,
    status: dto.status,
    restaurant: {
      id: dto.restaurant,
      name: dto.restaurantSnapshot?.name,
      image: dto.restaurantSnapshot?.image,
      cuisines: dto.restaurantSnapshot?.cuisines || [],
    },
    items: (dto.items || []).map((item, i) => adaptOrderItem(item, dto.id, i)),
    address: dto.address, // { label, fullAddress, phone } — already frozen by the backend
    paymentMethod: dto.paymentMethod,
    instructions: dto.instructions || "",
    promoCode: dto.promoCode || null,
    subtotal: dto.subtotal,
    deliveryFee: dto.deliveryFee,
    taxes: dto.taxes,
    discount: dto.discount,
    grandTotal: dto.grandTotal,
    etaMinutes: dto.etaMinutes,
    // The backend does keep its own real timeline (order.timeline),
    // but it only ever records "placed" (or "placed" -> "cancelled")
    // from user-facing actions in this scope — admin status updates
    // are a separate, unimplemented surface. buildTimeline() derives
    // the same shape OrderTimeline already renders from `status` +
    // `placedAt`, so the UI stays correct either way.
    timeline: buildTimeline(dto.status, dto.createdAt),
  };
}

export function OrderProvider({ children }) {
  const auth = useContext(AuthContext);
  const isAuthenticated = Boolean(auth?.isAuthenticated);
  const userName = auth?.user?.name;

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersMeta, setOrdersMeta] = useState(null);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);

  const refreshAddresses = useCallback(async () => {
    const list = await userService.getAddresses();
    setAddresses(list.map(adaptAddress));
    return list;
  }, []);

  const refreshOrders = useCallback(async (params = {}) => {
    const { orders: list, meta } = await orderService.listOrders(params);
    setOrders(list.map(adaptOrder));
    setOrdersMeta(meta);
    return list;
  }, []);

  // Load addresses + orders once a session exists; reset on logout
  // (both endpoints require auth and would 401 otherwise).
  useEffect(() => {
    if (!isAuthenticated) {
      setAddresses([]);
      setAddressesLoading(false);
      return undefined;
    }
    let cancelled = false;
    setAddressesLoading(true);
    userService
      .getAddresses()
      .then((list) => {
        if (!cancelled) setAddresses(list.map(adaptAddress));
      })
      .catch(() => {
        if (!cancelled) setAddresses([]);
      })
      .finally(() => {
        if (!cancelled) setAddressesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setOrders([]);
      setOrdersMeta(null);
      setOrdersLoading(false);
      return undefined;
    }
    let cancelled = false;
    setOrdersLoading(true);
    orderService
      .listOrders()
      .then(({ orders: list, meta }) => {
        if (!cancelled) {
          setOrders(list.map(adaptOrder));
          setOrdersMeta(meta);
        }
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // ---- Addresses ----
  const addAddress = useCallback(
    async (form) => {
      const payload = toAddressPayload(form, userName);
      const dto = await userService.createAddress(payload);
      const adapted = adaptAddress(dto);
      setAddresses((prev) => {
        const next = adapted.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [...next, adapted];
      });
      return adapted;
    },
    [userName],
  );

  const updateAddressById = useCallback(
    async (id, form) => {
      const payload = toAddressPayload(form, userName);
      const dto = await userService.updateAddress(id, payload);
      const adapted = adaptAddress(dto);
      setAddresses((prev) =>
        prev.map((a) => {
          if (a.id === id) return adapted;
          return adapted.isDefault ? { ...a, isDefault: false } : a;
        }),
      );
      return adapted;
    },
    [userName],
  );

  const removeAddress = useCallback(
    async (id) => {
      await userService.deleteAddress(id);
      // The backend may promote a different address to default on
      // delete (address.service.js#deleteAddress) — refetch rather
      // than guess which one, so `isDefault` never drifts from the
      // server's actual state.
      await refreshAddresses();
    },
    [refreshAddresses],
  );

  const setDefaultAddress = useCallback(
    async (id) => {
      const dto = await userService.updateAddress(id, { isDefault: true });
      const adapted = adaptAddress(dto);
      setAddresses((prev) => prev.map((a) => (a.id === id ? adapted : { ...a, isDefault: false })));
      return adapted;
    },
    [],
  );

  // ---- Orders ----
  const placeOrder = useCallback(async ({ addressId, paymentMethod, instructions = "" }) => {
    const dto = await orderService.createOrder({ addressId, paymentMethod, instructions });
    const adapted = adaptOrder(dto);
    setOrders((prev) => [adapted, ...prev]);
    return adapted;
  }, []);

  const cancelOrder = useCallback(async (orderId) => {
    const dto = await orderService.cancelOrder(orderId);
    const adapted = adaptOrder(dto);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? adapted : o)));
    return adapted;
  }, []);

  const getOrderById = useCallback((orderId) => orders.find((o) => o.id === orderId) || null, [orders]);

  // Loads (or refreshes) a single order into the cache — OrderDetails /
  // OrderSuccess call this on mount so a hard refresh or direct link
  // still resolves, not just orders already present from the list fetch.
  const fetchOrder = useCallback(async (orderId) => {
    setOrderDetailLoading(true);
    try {
      const dto = await orderService.getOrder(orderId);
      const adapted = adaptOrder(dto);
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === orderId);
        return exists ? prev.map((o) => (o.id === orderId ? adapted : o)) : [adapted, ...prev];
      });
      return adapted;
    } finally {
      setOrderDetailLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      // addresses
      addresses,
      addressesLoading,
      addAddress,
      updateAddressById,
      removeAddress,
      setDefaultAddress,
      refreshAddresses,
      // orders
      orders,
      ordersLoading,
      ordersMeta,
      orderDetailLoading,
      placeOrder,
      cancelOrder,
      getOrderById,
      fetchOrder,
      refreshOrders,
    }),
    [
      addresses,
      addressesLoading,
      addAddress,
      updateAddressById,
      removeAddress,
      setDefaultAddress,
      refreshAddresses,
      orders,
      ordersLoading,
      ordersMeta,
      orderDetailLoading,
      placeOrder,
      cancelOrder,
      getOrderById,
      fetchOrder,
      refreshOrders,
    ],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}
