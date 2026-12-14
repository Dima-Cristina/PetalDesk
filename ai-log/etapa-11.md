# Stage 11: JWT authentication

## Tools
- GitHub Copilot in VS Code

## Conversations
- Stage 11: user registration, login, logout, JWT middleware and per-user
  separation of floral orders for PetalDesk.

## Key requests
### 1. Backend authentication
- Asked: add bcrypt password hashing and JWT registration/login routes.
- Implemented `backend/src/routes/auth.js`, public `user` responses, duplicate
  email handling and `/auth/me`.

### 2. Protected data ownership
- Added `backend/src/middleware/auth.js` and applied it to `/comenzi`.
- Replaced the demo user constant in every order query with `req.user.id`.

### 3. React authentication
- Added `AuthContext`, `ProtectedRoute`, login and registration pages.
- Added automatic bearer headers, token persistence, refresh validation,
  logout and the requested login test ids.

## What I learned
Password hashes cannot be decrypted. Login compares the submitted password
with the stored bcrypt hash. JWT payload data is signed, not secret, so client
input must never supply an owner id. The same `GET`, `PATCH` and `DELETE`
ownership rules must use the token-derived user id.
