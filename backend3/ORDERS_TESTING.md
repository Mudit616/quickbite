# Orders Module — Postman Testing Guide

Base URL: `http://localhost:5000/api/v1`

All endpoints require `Authorization: Bearer <accessToken>` (get one from
`POST /auth/login`, from Step 3). Admin-only actions require a user whose
`role` is `"admin"`.

Setup before testing orders:
1. Register/log in as a normal user → save the `accessToken`.
2. Add at least one address: use whatever `POST /users/me/addresses`
   endpoint Step 4 exposes (or seed one directly in Mongo) — note its
   `id`, this is your `addressId`.
3. Add at least one item to the cart: `POST /cart/items` with a valid
   `menuItemId` from an existing, active restaurant.

---

## 1. POST /api/v1/orders — Place an order

**Request**
```
POST /api/v1/orders
Authorization: Bearer <userAccessToken>
Content-Type: application/json

{
  "addressId": "665f1a2b3c4d5e6f7a8b9c01",
  "paymentMethod": "cod",
  "instructions": "Leave at the door, please."
}
```
`paymentMethod` must be one of `cod`, `card`, `upi`.

**Success response — 201**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Order placed successfully",
  "data": {
    "order": {
      "id": "665f...",
      "orderNumber": "QB-7K3M9",
      "user": "665f...",
      "restaurant": "665f...",
      "restaurantSnapshot": { "name": "Pizza Place", "image": "...", "cuisines": ["Pizza"] },
      "items": [
        { "menuItem": "665f...", "name": "Margherita", "image": "...", "unitPrice": 249, "quantity": 2, "selectedOptions": [] }
      ],
      "address": { "label": "Home", "fullAddress": "221B Baker St, Delhi, DL 110001", "phone": "9999999999" },
      "paymentMethod": "cod",
      "instructions": "Leave at the door, please.",
      "promoCode": null,
      "subtotal": 498,
      "deliveryFee": 30,
      "taxes": 24.9,
      "discount": 0,
      "grandTotal": 552.9,
      "etaMinutes": 40,
      "status": "placed",
      "timeline": [{ "status": "placed", "at": "2026-08-01T07:00:00.000Z" }],
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

**Expected database changes**
- New document in `orders` with a unique `orderNumber` (`QB-XXXXX`).
- The user's `cart` document: `items` emptied, `restaurant` and
  `couponCode` reset to `null`.
- The `restaurants` document referenced: `popularity` incremented by 1.

---

## 2. GET /api/v1/orders — Order history

**Request**
```
GET /api/v1/orders?page=1&limit=10
Authorization: Bearer <userAccessToken>
```

**Success response — 200**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Orders fetched",
  "data": { "orders": [ { "id": "...", "orderNumber": "QB-7K3M9", "status": "placed", "grandTotal": 552.9, "...": "..." } ] },
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```
A normal user only ever sees orders where `user` matches their own id.
An admin token hitting the same endpoint sees every user's orders, and
may narrow with `?status=placed` or `?userId=<id>`.

**Expected database changes:** none — read-only.

---

## 3. GET /api/v1/orders/:id — Single order

**Request**
```
GET /api/v1/orders/665f1a2b3c4d5e6f7a8b9c02
Authorization: Bearer <userAccessToken>
```

**Success response — 200:** same `order` shape as the create response.

**Expected database changes:** none — read-only.

---

## 4. PATCH /api/v1/orders/:id/cancel — Cancel

**Request**
```
PATCH /api/v1/orders/665f1a2b3c4d5e6f7a8b9c02/cancel
Authorization: Bearer <userAccessToken>
```
(no body required)

**Success response — 200**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Order cancelled",
  "data": {
    "order": {
      "status": "cancelled",
      "timeline": [
        { "status": "placed", "at": "..." },
        { "status": "cancelled", "at": "..." }
      ]
    }
  }
}
```

**Expected database changes:** order's `status` set to `cancelled`, one
new `timeline` entry appended.

Only works while the order is still `placed` or `confirmed` — see
failing scenario below.

---

## 5. PATCH /api/v1/orders/:id/status — Admin status update

**Request**
```
PATCH /api/v1/orders/665f1a2b3c4d5e6f7a8b9c02/status
Authorization: Bearer <adminAccessToken>
Content-Type: application/json

{ "status": "confirmed" }
```
Valid `status` values here: `confirmed`, `preparing`,
`out_for_delivery`, `delivered`, `cancelled`. Each call must move to
the *next* step in the sequence (`placed → confirmed → preparing →
out_for_delivery → delivered`), or to `cancelled` from any
non-terminal state.

**Success response — 200:** same shape as cancel, with the new
`status` and an appended `timeline` entry.

**Expected database changes:** order's `status` updated, one new
`timeline` entry appended.

---

## Required test scenarios

| # | Scenario | How to trigger | Expected result |
|---|----------|-----------------|------------------|
| 1 | Successful order | Valid cart + valid address + valid payment method | `201`, order created, cart cleared, restaurant popularity +1 |
| 2 | Empty cart | Call `POST /orders` with an empty/no cart | `400 Bad Request — "Your cart is empty."` |
| 3 | Invalid address | Send an `addressId` that doesn't exist or belongs to another user | `400 Bad Request — "Address not found for this user."` (caught by the validator before the controller runs) |
| 4 | Invalid payment method | Send `"paymentMethod": "bitcoin"` | `400 Bad Request — "paymentMethod must be one of: cod, card, upi."` |
| 5 | Cancel order | `PATCH /orders/:id/cancel` while status is `placed`/`confirmed` | `200`, status → `cancelled` |
| 5b | Cancel too late | Same call once status is `preparing` or later | `400 Bad Request — Order cannot be cancelled once it is "preparing".` |
| 6 | Update status | `PATCH /orders/:id/status` as admin, `{"status":"confirmed"}` on a `placed` order | `200`, status → `confirmed` |
| 6b | Invalid transition | `{"status":"delivered"}` on a `placed` order | `400 Bad Request — Cannot change order status from "placed" to "delivered".` |
| 6c | Non-admin tries to update status | Same call with a normal user's token | `403 Forbidden` |
| 7 | View history | `GET /orders` as the order's owner | `200`, order appears |
| 7b | View history as a different user | `GET /orders` with a *different* user's token | `200`, that order does **not** appear in the list |
| 8 | View single order | `GET /orders/:id` as the owner or an admin | `200`, order returned |
| 8b | View someone else's order | `GET /orders/:id` as a different non-admin user | `403 Forbidden` |
