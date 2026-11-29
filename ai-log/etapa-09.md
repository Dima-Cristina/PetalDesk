# Stage 9: AI log

## Tools
- Antigravity

## Conversations
- (stage 9: custom Node.js and Express backend for the PetalDesk flower shop app)

## Key requests
### 1. Express 5 backend and REST routes
- Asked: for help with Stage 9 replacing `json-server` with an Express backend adapted to PetalDesk (`comenzi`, `nume`, `livrata`, `tip`)
- Got: `backend/` project with `app.js` separated from `server.js`, `/health` check, `/comenzi` router with all 5 CRUD routes (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`), 404 handler, centralized error middleware, and CORS configured for `http://localhost:5173`

### 2. Server-side validation and frontend cleanup
- Asked: to validate payloads on the server, surface `{ error }` messages in `frontend/src/api.js`, and remove `json-server`
- Got: `backend/src/validation.js` with `TIPURI = ["buchet", "aranjament", "planta"]`, field whitelisting, `parseId`, updated `api.js` error handling, and removal of `frontend/db.json` and `json-server` from `frontend/package.json`

## What I learned / what did not work
I learned why `cors()` and `express.json()` must be registered before routes, why `app.js` is kept separate from `server.js`, and why server-side validation and field whitelisting are mandatory even when the React form already validates input. Testing with `fetch`/`curl` independently of the UI confirms HTTP status codes and CORS headers before checking the browser.
