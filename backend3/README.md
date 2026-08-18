# QuickBite Backend

Express + MongoDB backend for the QuickBite MERN food delivery app.

**Status: Step 2 — backend foundation only.** No auth, models, controllers, or CRUD routes exist yet (see the architecture doc for what's coming in later steps). This step gives you a server that boots, connects to MongoDB, and answers one endpoint: `GET /api/v1/health`.

---

## 1. Install dependencies

```bash
cd quickbite-backend
npm install
```

This installs everything listed in `package.json`: `express`, `mongoose`, `dotenv`, `cors`, `morgan`, `cookie-parser`, `bcrypt`, `jsonwebtoken`, `multer`, `cloudinary`, `express-validator`, plus `nodemon` as a dev dependency for auto-restart.

---

## 2. Run MongoDB

Pick either option:

**Option A — Local MongoDB**
Install MongoDB Community Server, then start it:
```bash
mongod --dbpath /path/to/your/data/dir
```
It listens on `mongodb://localhost:27017` by default.

**Option B — MongoDB Atlas (cloud, no local install)**
1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Under **Database Access**, create a user with a password.
3. Under **Network Access**, allow your current IP (or `0.0.0.0/0` for local dev).
4. Under **Database → Connect → Drivers**, copy the connection string — it looks like:
   `mongodb+srv://<user>:<password>@cluster.mongodb.net/quickbite`

---

## 3. Configure `.env`

Copy the example file:
```bash
cp .env.example .env
```

Then fill in `.env`:

```
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb://localhost:27017/quickbite
# or your Atlas connection string from step 2

JWT_ACCESS_SECRET=any-long-random-string-for-now
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=another-long-random-string-for-now
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_SALT_ROUNDS=10
```

At this step, only `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` are actually required for the server to start — `src/config/env.js` checks for these three and will throw a clear error naming whichever one is missing. The JWT/bcrypt/Cloudinary values aren't used by any code yet (that's Step 3+), but setting them now means `.env` is already complete when auth is built.

You can generate a quick random secret with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 4. Start the server

Development (auto-restarts on file changes, via nodemon):
```bash
npm run dev
```

Production:
```bash
npm start
```

You should see:
```
[mongodb] connected
[server] QuickBite API running in development mode on port 5000
[server] Health check: http://localhost:5000/api/v1/health
```

If `MONGODB_URI` is wrong or MongoDB isn't running, you'll see a clear `[mongodb] connection error` / `[server] Failed to start` message instead of a silent hang or crash.

---

## 5. Test the Health API in Postman

1. Open Postman, create a new request.
2. Method: **GET**
3. URL: `http://localhost:5000/api/v1/health`
4. Click **Send**.

**Expected response — status `200 OK`:**
```json
{
  "success": true,
  "message": "Server is running",
  "data": null
}
```

**Sanity checks worth trying:**
- Hit a route that doesn't exist, e.g. `GET http://localhost:5000/api/v1/nonsense` → should return `404` with:
  ```json
  { "success": false, "message": "Route not found: GET /api/v1/nonsense" }
  ```
  This confirms `notFound.middleware.js` and `errorHandler.middleware.js` are wired correctly.
- Stop MongoDB and restart the server → it should log a connection error and exit rather than start "successfully" with no database.

---

## 6. Test the Authentication API in Postman

Base URL for all requests below: `http://localhost:5000/api/v1/auth`. Do these in order — each one builds on the last (register creates the account login/me/logout use; forgot-password's token feeds reset-password).

### 6.1 Register — `POST /auth/register`

Body (raw JSON):
```json
{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "password": "Passw0rd1"
}
```

Expected — `201 Created`:
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "name": "Asha Rao",
      "email": "asha@example.com",
      "role": "user",
      "avatarSeed": "AS",
      "addresses": [],
      "createdAt": "2026-08-01T10:00:00.000Z",
      "updatedAt": "2026-08-01T10:00:00.000Z",
      "id": "64f1c2b3e4b0a1a2b3c4d5e6"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```
**Save `accessToken`** — every protected request below needs it. In Postman, easiest way: add a test script on this request —
```js
pm.environment.set("accessToken", pm.response.json().data.accessToken);
```
— then use `{{accessToken}}` in later requests, instead of copy-pasting.

**Error cases to try:**
- Same email again → `409 Conflict`, `"An account with this email already exists."`
- Weak password (e.g. `"abc"`) → `400 Bad Request`:
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": [
      { "field": "password", "message": "Password must be at least 8 characters." }
    ]
  }
  ```
- Missing name → `400` with a `field: "name"` error.

### 6.2 Login — `POST /auth/login`

Body:
```json
{
  "email": "asha@example.com",
  "password": "Passw0rd1"
}
```

Expected — `200 OK`, same shape as register's response (`user` + `accessToken`).

**Error case:** wrong password or unregistered email → `401 Unauthorized`:
```json
{ "success": false, "message": "Incorrect email or password." }
```
(Intentionally identical for both cases — doesn't reveal which one was wrong.)

### 6.3 Get current user — `GET /auth/me`

Headers: `Authorization: Bearer {{accessToken}}`
No body.

Expected — `200 OK`:
```json
{
  "success": true,
  "message": "Current user fetched",
  "data": {
    "user": {
      "name": "Asha Rao",
      "email": "asha@example.com",
      "role": "user",
      "avatarSeed": "AS",
      "addresses": [],
      "createdAt": "2026-08-01T10:00:00.000Z",
      "updatedAt": "2026-08-01T10:00:00.000Z",
      "id": "64f1c2b3e4b0a1a2b3c4d5e6"
    }
  }
}
```

**Error cases:**
- No `Authorization` header → `401`, `"Authentication required. Provide a Bearer token."`
- Garbled/expired token → `401`, `"Invalid authentication token."` / `"Session expired. Please log in again."`

### 6.4 Logout — `POST /auth/logout`

Headers: `Authorization: Bearer {{accessToken}}`
No body.

Expected — `200 OK`:
```json
{ "success": true, "message": "Logged out successfully" }
```
Tokens are stateless in this step (no refresh cookie/blacklist yet), so this doesn't invalidate the token server-side — the frontend just discards it. `GET /auth/me` with the same token will still succeed until it naturally expires; that's expected at this step.

### 6.5 Forgot password — `POST /auth/forgot-password`

Body:
```json
{ "email": "asha@example.com" }
```

Expected — `200 OK` (development mode — `NODE_ENV != production`):
```json
{
  "success": true,
  "message": "If that email exists, a reset link is on its way.",
  "data": {
    "resetToken": "3f9a1c...raw-hex-token...",
    "resetPasswordUrl": "http://localhost:5173/reset-password?token=3f9a1c..."
  }
}
```
**Save `resetToken`** for the next step. Try it with an email that isn't registered too — you should still get `200` and the generic message, just with no `data` (no email enumeration). In production this response would omit `data` entirely and email the link instead — no SMTP is wired up in this step by design.

### 6.6 Reset password — `POST /auth/reset-password`

Body:
```json
{
  "token": "3f9a1c...raw-hex-token...",
  "password": "NewPassw0rd2"
}
```

Expected — `200 OK`:
```json
{ "success": true, "message": "Password updated — you can sign in now." }
```

**Error cases:**
- Reused/garbage token → `400`, `"This reset link is invalid or has expired. Request a new one."`
- Wait 15+ minutes after requesting it → same expired-token error (TTL is enforced server-side via `resetPasswordExpires`).

Then confirm it worked: `POST /auth/login` with the **new** password should succeed; the old password should now fail with `401`.

### 6.7 Admin-only routes (nothing to test yet)

`requireRole("admin")` (`src/middleware/role.middleware.js`) exists and is ready to use, but no route in this step uses it — there's no way to become an `admin` yet (registration always creates `role: "user"`). It'll be exercised once Restaurant/MenuItem admin routes are built in a later step. If you want to manually test it sooner, you can flip a user's `role` to `"admin"` directly in the database (e.g. via MongoDB Compass or the `mongo` shell) and confirm a route protected by it returns `403` for a `role: "user"` token and succeeds for the `admin` one.

---

## Project structure

```
src/
  config/       # env, MongoDB, Cloudinary configuration
  controllers/  # auth.controller.js — register/login/logout/me/forgot/reset
  middleware/   # asyncHandler, 404 handler, global error handler,
                # validate (express-validator results -> ApiError),
                # auth (verifies Bearer token -> req.user),
                # role (requireRole("admin"))
  models/       # User.js — schema, bcrypt hashing, embedded addresses
  routes/       # index.js (mounts /health, /auth) + auth.routes.js
  services/     # auth.service.js — token signing, reset-token generation/hashing
  utils/        # ApiResponse, ApiError
  validators/   # auth.validator.js — express-validator chains
  app.js        # Express app: middleware + route wiring
  server.js     # entry point: env validation, DB connect, HTTP listen, graceful shutdown
```

`controllers/`, `models/`, `services/`, `validators/` still hold `.gitkeep` placeholders for everything beyond auth (Restaurant, MenuItem, Order, Cart, Wishlist, Review) — those are built in later steps, per the approved architecture doc.
