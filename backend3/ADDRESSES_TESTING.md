# User Address Module (Step 7.5) — Postman Testing Guide

Base URL: `http://localhost:5000/api/v1`

All endpoints require `Authorization: Bearer <accessToken>` (get one from
`POST /auth/login`). Every route operates on the caller's **own**
addresses only — there is no user id in any URL.

**Note on field names:** the request/response body uses `addressLine1`,
`addressLine2`, and `postalCode`. Internally these are stored as
`line1`/`line2`/`pincode` on the User document (that's what
`order.service.js` already reads when placing an order) — this is
invisible to you as an API consumer, mentioned here only so it's not a
surprise if you ever inspect the raw Mongo document.

---

## 1. POST /api/v1/users/me/addresses — Add address

**Request**
```
POST /api/v1/users/me/addresses
Authorization: Bearer <userAccessToken>
Content-Type: application/json

{
  "label": "Home",
  "fullName": "Asha Rao",
  "phone": "9876543210",
  "addressLine1": "221B Baker Street",
  "addressLine2": "Near City Mall",
  "landmark": "Opposite the blue water tank",
  "city": "Delhi",
  "state": "Delhi",
  "postalCode": "110001",
  "country": "India",
  "latitude": 28.6139,
  "longitude": 77.2090
}
```
`label` must be one of `Home`, `Work`, `Other`. `addressLine2`,
`landmark`, `country`, `latitude`, `longitude` are optional. `isDefault`
is also accepted but you don't need to send it for your first address —
see the business rule below.

**Success response — 201**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Address added",
  "data": {
    "address": {
      "_id": "665f1a2b3c4d5e6f7a8b9c01",
      "label": "Home",
      "fullName": "Asha Rao",
      "phone": "9876543210",
      "addressLine1": "221B Baker Street",
      "addressLine2": "Near City Mall",
      "landmark": "Opposite the blue water tank",
      "city": "Delhi",
      "state": "Delhi",
      "postalCode": "110001",
      "country": "India",
      "latitude": 28.6139,
      "longitude": 77.209,
      "isDefault": true,
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```
Note `isDefault: true` even though it wasn't sent in the request —
**the first address a user adds is always auto-defaulted.**

**Expected database changes:** a new subdocument pushed into the
caller's `users.addresses` array.

---

## 2. GET /api/v1/users/me/addresses — List addresses

**Request**
```
GET /api/v1/users/me/addresses
Authorization: Bearer <userAccessToken>
```

**Success response — 200**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Addresses fetched",
  "data": {
    "addresses": [
      { "_id": "665f...01", "label": "Home", "isDefault": true, "...": "..." },
      { "_id": "665f...02", "label": "Work", "isDefault": false, "...": "..." }
    ]
  }
}
```

**Expected database changes:** none — read-only.

---

## 3. PATCH /api/v1/users/me/addresses/:addressId — Update address

**Request (edit fields)**
```
PATCH /api/v1/users/me/addresses/665f1a2b3c4d5e6f7a8b9c01
Authorization: Bearer <userAccessToken>
Content-Type: application/json

{ "phone": "9999988888", "landmark": "Next to the pharmacy" }
```
Only the fields you send are changed (partial update). All fields are
optional on PATCH; anything sent is validated with the same rules as
create.

**Success response — 200:** same `address` shape as create, with the
updated fields.

---

## 4. PATCH .../:addressId — Change the default address

**Request**
```
PATCH /api/v1/users/me/addresses/665f1a2b3c4d5e6f7a8b9c02
Authorization: Bearer <userAccessToken>
Content-Type: application/json

{ "isDefault": true }
```

**Success response — 200:** the target address now has
`"isDefault": true`.

**Expected database changes:** the target address's `isDefault` is set
to `true`, and **every other address on the same user is automatically
set to `isDefault: false`** — there is never more than one default at
once.

---

## 5. DELETE /api/v1/users/me/addresses/:addressId — Delete address

**Request**
```
DELETE /api/v1/users/me/addresses/665f1a2b3c4d5e6f7a8b9c02
Authorization: Bearer <userAccessToken>
```

**Success response — 200**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Address deleted",
  "data": null
}
```

**Expected database changes:** the subdocument is removed from
`users.addresses`. If the deleted address was the default and other
addresses remain, one of the remaining addresses is automatically
promoted to default (so checkout is never left without one).

---

## Required test scenarios

| # | Scenario | How to trigger | Expected result |
|---|----------|-----------------|------------------|
| 1 | Add first address | `POST` with no `isDefault` field, user has none yet | `201`, `isDefault: true` automatically |
| 2 | Add second address | `POST` another address, no `isDefault` field | `201`, `isDefault: false`; first address stays default |
| 3 | Add address, explicit default | `POST` a third address with `"isDefault": true` | `201`, new address is default; the previous default is now `false` |
| 4 | List addresses | `GET /users/me/addresses` | `200`, all of the caller's addresses, exactly one with `isDefault: true` |
| 5 | Update address fields | `PATCH` with `{ "city": "Gurugram" }` | `200`, only `city` changes |
| 6 | Change default | `PATCH` a non-default address with `{ "isDefault": true }` | `200`, that address becomes default; old default flips to `false` |
| 6b | Unset default directly | `PATCH` the current default with `{ "isDefault": false }` | `400 Bad Request` — "Cannot unset the default address directly — set another address as default instead." |
| 7 | Delete non-default address | `DELETE` an address where `isDefault` is `false` | `200`, address removed, existing default unchanged |
| 7b | Delete the default address | `DELETE` the current default (other addresses remain) | `200`, address removed, another address is auto-promoted to `isDefault: true` |
| 8 | Missing required field | `POST` without `phone` | `400 Bad Request` — "Phone number is required." |
| 9 | Invalid label | `POST` with `"label": "Gym"` | `400 Bad Request` — "Label must be one of: Home, Work, Other." |
| 10 | Invalid phone | `POST` with `"phone": "abc"` | `400 Bad Request` — phone format error |
| 11 | Invalid postal code | `POST` with `"postalCode": "!!"` | `400 Bad Request` — postal code format error |
| 12 | No auth token | Any endpoint, no `Authorization` header | `401 Unauthorized` |
| 13 | Access another user's address | `PATCH`/`DELETE` an `addressId` that exists but belongs to a different user | `404 Not Found` — "Address not found." (addresses are only ever looked up inside the caller's own `req.user.addresses`, so another user's address id simply doesn't resolve) |
| 14 | Unknown addressId | `PATCH`/`DELETE` a well-formed but non-existent Mongo id | `404 Not Found` — "Address not found." |
| 15 | Malformed addressId | `PATCH`/`DELETE` with `addressId: "not-an-id"` | `400 Bad Request` — "addressId must be a valid id." |
| 16 | Checkout still works | `POST /orders` with an `addressId` from this module | `201`, order created — confirms Orders integration wasn't broken |
