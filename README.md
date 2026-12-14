# PetalDesk

A web app for managing the orders of a flower shop: the florist adds orders for bouquets, arrangements and potted plants, marks them as delivered and organizes them by occasion.

## Data model

| Field       | Type         | Notes                                           |
| ----------- | ------------ | ----------------------------------------------- |
| name        | text         | required, max 100 chars                         |
| delivered   | boolean      | toggled from the list, default false            |
| type        | fixed values | bouquet, arrangement, plant                     |
| occasion    | relation     | Birthday, Wedding, Condolences (from week 10)   |
| user        | relation     | the owner of the item (from week 11)            |

Sample data used across all stages:

1. Buchet de trandafiri roșii, in preparation, bouquet
2. Aranjament floral nuntă, delivered, arrangement
3. Orhidee în ghiveci, in preparation, plant

## How to run
```bash
docker compose up --build
```
Prepare the root `.env` from `.env.example` before the first run, then open
http://localhost:8080. The API is available at http://localhost:3001.
To stop the services, run `docker compose down`. The database stays in its
named volume; `docker compose down -v` deletes that data.

For local development without Docker, start the backend with `npm run dev`
from `backend/` and the frontend with `npm run dev` from `frontend/`.

## AI usage

| Tool   | Used for                                   |
| ------ | ------------------------------------------ |
| Claude | HTML/CSS structure, Git steps, stage 1     |

Details per stage: see the ai-log/ folder.

## Stage 2: data logic
Plain JavaScript, no DOM. `comenzi.js` holds the array and the functions
that read and change it. Results are printed in the browser console (F12).

## Stage 3: Vite and React project
The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the list is still printed raw.

## Stage 4: components
The list is rendered from the data, through two components:
- `ComandaList` receives the whole array and renders one card per item
- `ComandaCard` receives a single item through props and displays it

## Stage 5: local state and events
The list lives in React state. Checking and deleting work from the page,
and the counters in the header follow automatically. A button in the
header switches between light and dark mode.

## Stage 6: mock API
Orders are loaded from the local JSON Server API configured by `frontend/db.json`.

## Stage 7: order form and validation
The florist can add bouquets, floral arrangements, and potted plants from
a controlled form. Names are required and limited to 100 characters.
Creating, marking as delivered, and deleting an order are saved through the
API before the page updates, so changes survive a refresh.

## Stage 8: navigation and component styles
React Router splits PetalDesk into an order list, a detail page at
`/comenzi/:id`, an about page and a 404 page. Navigation stays in the app
without full-page reloads. The shared header and footer live in a layout,
and component styles are kept in CSS Modules; `index.css` contains shared
colors, panels, badges, errors and theme styles.

The detail page loads the selected floral order from JSON Server. It shows
loading and error states, the flower type, delivery status and order ID.

## Stage 9: own backend
json-server is gone. The API is an Express server in `backend/`, with REST
routes for `/comenzi`, server-side validation, consistent `{ error }` JSON
responses and CORS configured for `http://localhost:5173`. Order data is
still kept in memory and resets on restart.

```bash
curl -s -w ' -> %{http_code}\n' http://localhost:3001/comenzi
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/comenzi \
  -H "Content-Type: application/json" \
  -d '{"nume":"Buchet de lalele","tip":"buchet"}'
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/comenzi \
  -H "Content-Type: application/json" \
  -d '{"nume":""}'
curl -s -w ' -> %{http_code}\n' http://localhost:3001/comenzi/999
curl -s -w ' -> %{http_code}\n' -X PATCH http://localhost:3001/comenzi/4 \
  -H "Content-Type: application/json" \
  -d '{"livrata":true}'
curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/comenzi/4
```

## Stage 10: MariaDB and full CRUD

MariaDB runs in Docker through `docker-compose.yml`. PetalDesk data is
stored in `users`, `ocazii` and `comenzi`, with foreign keys, parameterized
queries and a LEFT JOIN that adds the occasion name to every order. Editing,
status updates and deletion are available from the detail page.

```bash
cp .env.example .env
cd backend && cp .env.example .env
docker compose up -d
cd backend && npm start
cd ../frontend && npm run dev
```

Stop and reset the database with:

```bash
docker compose down
docker compose down -v
docker compose up -d
```

## Verification table (Stage 11)

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S11-R1 | register creates a bcrypt password hash | [backend/src/routes/auth.js](backend/src/routes/auth.js), [database/schema.sql](database/schema.sql) | POST `/auth/register`, then inspect `parola_hash` |
| S11-R2 | wrong password and unknown email return the same 401 | [backend/src/routes/auth.js](backend/src/routes/auth.js) | Submit both login cases |
| S11-R3 | missing or invalid token returns 401 | [backend/src/middleware/auth.js](backend/src/middleware/auth.js), [backend/src/app.js](backend/src/app.js) | Call `/comenzi` without a token and with an invalid token |
| S11-R4 | two users see separate order lists | [backend/src/routes/comenzi.js](backend/src/routes/comenzi.js) | Login as Ana, then as Bogdan |
| S11-R5 | another user's item returns 404 on read, update and delete | [backend/src/routes/comenzi.js](backend/src/routes/comenzi.js) | Use Ana's token on Bogdan's order id |
| S11-R6 | owner id comes only from `req.user.id` | [backend/src/routes/comenzi.js](backend/src/routes/comenzi.js) | Search for `DEMO_USER_ID` and `req.body.user_id` |
| S11-R7 | refresh keeps the session and logout closes it | [frontend/src/auth/AuthContext.jsx](frontend/src/auth/AuthContext.jsx), [frontend/src/components/Layout.jsx](frontend/src/components/Layout.jsx) | Refresh, then click the `logout` button |
| S11-R8 | Stage 11 README section and AI log exist | [README.md](README.md), [ai-log/etapa-11.md](ai-log/etapa-11.md) | Read |
| S11-R9 | Stage 11 commit is pushed | GitHub commit history | Commit history |

## Status
- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components built from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing, order details and CSS Modules
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [x] Stage 12: Docker Compose

## Stage 11: authentication

PetalDesk supports account registration and login with hashed passwords and
JWT authentication. The server stores passwords with bcrypt and never returns
the password hash to the client. Every floral order belongs to a user; all
order queries take the user id only from `req.user.id`, never from request
body or query parameters. Demo accounts:

- `ana@petaldesk.local / parola123`
- `bogdan@petaldesk.local / parola123`

Protected pages use `ProtectedRoute` and the React auth context keeps the
current session through refresh via `/auth/me`. Logout removes the saved JWT.

## Stage 12: Docker Compose

The complete application runs with Docker Compose: MariaDB, the Express API,
and the React production build served by Nginx. The database has a persistent
named volume and a healthcheck; the API waits for the database and has its own
healthcheck before the frontend starts. The API container runs as a non-root
user. Nginx falls back to `index.html` so React Router routes work after refresh.

Ensure the root `.env` has the values from `.env.example`. If `.env` already
exists, merge in the missing values rather than overwriting it. In particular,
set `JWT_SECRET` to a private value of at least 32 characters (the Stage 10
`.env` may not have this setting). Update the example database passwords, then
run:

```bash
docker compose up --build
```

Open http://localhost:8080. The API is exposed on port 3001, while MariaDB is
only reachable by other Compose services, so it does not claim host port 3306.
Use `API_PORT` and `WEB_PORT` to change the host ports. If the API host port is
changed, also set `VITE_API_URL` to the corresponding browser-accessible URL.
`CORS_ORIGIN` must match the frontend's browser URL. Stop with
`docker compose down`; the named database volume is retained. `docker compose
down -v` removes the database volume and its data.

### Stage 12 verification

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S12-R1 | Compose defines MariaDB, backend and frontend | [docker-compose.yml](docker-compose.yml) | `docker compose config` |
| S12-R2 | MariaDB data persists and waits for health | [docker-compose.yml](docker-compose.yml) | Restart services and check data remains |
| S12-R3 | Backend image installs production dependencies and runs non-root | [backend/Dockerfile](backend/Dockerfile) | `docker compose build backend` |
| S12-R4 | Frontend is built with Vite and served by Nginx | [frontend/Dockerfile](frontend/Dockerfile), [frontend/nginx.conf](frontend/nginx.conf) | `docker compose build frontend` |
| S12-R5 | React routes load when opened or refreshed directly | [frontend/nginx.conf](frontend/nginx.conf) | Refresh `/comenzi/1` |
| S12-R6 | Environment template excludes local secrets; DB is not published to host | [.env.example](.env.example), [docker-compose.yml](docker-compose.yml) | Inspect config and published ports |
| S12-R7 | Stage documentation and AI log exist | [README.md](README.md), [ai-log/etapa-12.md](ai-log/etapa-12.md) | Read |

## Verification table

| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S1-R1 | README: description, fields, sample data, how to run | [README.md] | read |
| S1-R2 | AI usage section | https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/ai-log/etapa-01.md?plain=1#L1-L15 | read |
| S1-R3 | AI log for stage 1 | https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/ai-log/etapa-01.md?plain=1#L1-L15 | read |
| S1-R4 | header, form (text + select), 3 cards with own data | https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/index.html#L10-L63 | open the page |
| S1-R5 | finished card looks different | https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/style.css#L127-L131 | look at the card |
| S1-R6 | 2 columns on desktop, 1 under 700px | https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/style.css#L159-L162 , https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/style.css#L38-L47 | resize < 700px |
| S1-R7 | visible focus, readable dark theme | https://github.com/Dima-Cristina/PetalDesk/blob/6c7da083682b2b32cb1577b769d88f64c7d2fb9e/style.css#L140-L157 | Tab; dark mode |
| S1-R8 | commit "Stage 1" pushed | https://github.com/Dima-Cristina/PetalDesk/commit/253b969e5a05be89a4e6386a26778f03ca5b1644 | commit history |
## Verification table (Stage 2)
| S2-R1 | JS file linked, logs on page load | https://github.com/Dima-Cristina/PetalDesk/blob/139e85d10c807c1b99b7a0b370bcd3fa50d96f1e/index.html#L66 | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag | https://github.com/Dima-Cristina/PetalDesk/blob/139e85d10c807c1b99b7a0b370bcd3fa50d96f1e/comenzi.js#L3-L9 | read |
| S2-R3 | list, count, search, add, toggle, delete | https://github.com/Dima-Cristina/PetalDesk/blob/139e85d10c807c1b99b7a0b370bcd3fa50d96f1e/comenzi.js#L12-L55 | console output |
| S2-R4 | add rejects empty name and invalid tag | https://github.com/Dima-Cristina/PetalDesk/blob/139e85d10c807c1b99b7a0b370bcd3fa50d96f1e/comenzi.js#L33-L45 | last 2 console lines |
| S2-R5 | original array unchanged after add | https://github.com/Dima-Cristina/PetalDesk/blob/139e85d10c807c1b99b7a0b370bcd3fa50d96f1e/comenzi.js#L66 | console line |
| S2-R6 | README Stage 2 section + AI log | README.md, ai-log/etapa02.md | read |
| S2-R7 | commit “Stage 2” pushed | https://github.com/Dima-Cristina/PetalDesk/commit/139e85d10c807c1b99b7a0b370bcd3fa50d96f1e | commit history |
## Verification table (Stage 3)

| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S3-R1 | npm run dev starts without errors | frontend/package.json | npm install, npm run dev |
| S3-R2 | app name and counter computed from data | https://github.com/Dima-Cristina/PetalDesk/blob/545ef1080b0f056d30c326d4cb81a21aba27b6d5/frontend/src/App.jsx#L8-L18 | edit data, save |
| S3-R3 | data from README, not from the example | https://github.com/Dima-Cristina/PetalDesk/blob/545ef1080b0f056d30c326d4cb81a21aba27b6d5/frontend/src/App.jsx#L1-L5 | compare with README |
| S3-R4 | stage 1 styles reused | frontend/src/App.css | look at the page |
| S3-R5 | node_modules ignored, build passes | frontend/.gitignore | npm run build |
| S3-R6 | README Stage 3 section + AI log | README.md, ai-log/etapa-03.md | read |
| S3-R7 | commit "Stage 3" pushed | https://github.com/Dima-Cristina/PetalDesk/commit/a7a8a04699def08c3f73363854eec264e0583b44 | commit history |
## Verification table (Stage 4)
| S4-R1 | 2+ components in src/components/ | [frontend/src/components/]https://github.com/Dima-Cristina/PetalDesk/tree/eb3d017986c32a89401909a287fcecd2a738c744/frontend/src/components | open folder |
| S4-R2 | card receives data through props |https://github.com/Dima-Cristina/PetalDesk/blob/eb3d017986c32a89401909a287fcecd2a738c744/frontend/src/components/ComandaCard.jsx#L8-L20 | read |
| S4-R3 | map + key={id}, no console warnings | https://github.com/Dima-Cristina/PetalDesk/blob/eb3d017986c32a89401909a287fcecd2a738c744/frontend/src/components/ComandaList.jsx#L8-L14 | F12, Console |
| S4-R4 | message for empty list | https://github.com/Dima-Cristina/PetalDesk/blob/eb3d017986c32a89401909a287fcecd2a738c744/frontend/src/components/ComandaList.jsx#L4-L7 | set array to [] |
| S4-R5 | state changes the card look | https://github.com/Dima-Cristina/PetalDesk/blob/eb3d017986c32a89401909a287fcecd2a738c744/frontend/src/components/ComandaCard.jsx#L10 | toggle a done flag |
| S4-R6 | README Stage 4 section + AI log | [README.md]https://github.com/Dima-Cristina/PetalDesk/blob/eb3d017986c32a89401909a287fcecd2a738c744/README.md, [ai-log/etapa-04.md](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/ai-log/etapa-04.md) | read |
| S4-R7 | commit "Stage 4" pushed | [commit](https://github.com/Dima-Cristina/PetalDesk/commit/<commit>) | commit history |
| S4-R7 | commit "Stage 4" pushed | https://github.com/Dima-Cristina/PetalDesk/commit/549239bc0ae8598560f2f1ed0cd6af7f4d80c3b2 | commit history |

## Verification table (Stage 5)

| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S5-R1 | list kept in useState, in App | [App.jsx#L17](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.jsx#L17) | read |
| S5-R2 | toggling changes state and card look | [App.jsx#L21-L25](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.jsx#L21-L25), [ComandaCard.jsx#L10-L16](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/components/ComandaCard.jsx#L10-L16) | click a checkbox |
| S5-R3 | delete removes the item | [App.jsx#L27-L29](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.jsx#L27-L29), [ComandaCard.jsx#L24-L30](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/components/ComandaCard.jsx#L24-L30) | click Delete |
| S5-R4 | header counter derived, not in state | [App.jsx#L39](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.jsx#L39) | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | [App.jsx#L21-L29](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.jsx#L21-L29) | read |
| S5-R6 | light / dark toggle: state + data-theme on html | [App.jsx#L32-L36](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.jsx#L32-L36), [App.css#L149-L176](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/frontend/src/App.css#L149-L176) | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log | [README.md](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/README.md), [ai-log/etapa-05.md](https://github.com/Dima-Cristina/PetalDesk/blob/<commit>/ai-log/etapa-05.md) | F12, Console |
| S5-R8 | commit "Stage 5" pushed | [commit](https://github.com/Dima-Cristina/PetalDesk/commit/<commit>) | commit history |

## Stage 6 verification

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S6-R1 | npm run api starts, routeshows JSON | [frontend/package.json](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/package.json#L11), [frontend/db.json](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/db.json#L1-L28) | Run `npm run api`, open `localhost:3001/comenzi` |
| S6-R2 | data no longer in React code | [frontend/src/App.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/App.jsx#L19-L22) | Read `useState([])` |
| S6-R3 | Loading message appears while waiting | [frontend/src/App.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/App.jsx#L121-L124) | Start the API with `--delay 4000` |
| S6-R4 | Error message appears when the API is down | [frontend/src/App.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/App.jsx#L126-L130) | Stop `npm run api`, refresh |
| S6-R5 | Fetch is isolated in `api.js` and URL uses the environment variable | [frontend/src/api.js](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/api.js#L2-L16), [frontend/env.example](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/env.example#L2) | Search for `fetch` and inspect the environment variable |
| S6-R6 | Stage 6 README section and AI log exist | [README.md](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/README.md?plain=1#L60-L61), [ai-log/etapa-06.md](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/ai-log/etapa-06.md) | Read |
| S6-R7 | Stage 6 commit is pushed | GitHub commit history | 3235b2587bdce457524d27001862ede51bf8d203 |

## Stage 7 verification

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S7-R1 | Controlled fields for the order name and flower type | [ComandaForm.jsx#L8-L92](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/components/ComandaForm.jsx#L8-L92) | Read |
| S7-R2 | Empty name shows an error and nothing is sent | [ComandaForm.jsx#L16-L44](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/components/ComandaForm.jsx#L16-L44) | Submit empty, watch Network |
| S7-R3 | Added order appears and survives refresh | [App.jsx#L53-L57](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/App.jsx#L53-L57), [api.js#L19-L24](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/api.js#L19-L24) | Add an order, refresh |
| S7-R4 | Delivery and deletion changes survive refresh | [App.jsx#L59-L84](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/App.jsx#L59-L84), [api.js#L26-L35](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/api.js#L26-L35) | Toggle or delete, refresh |
| S7-R5 | Submit is disabled while saving; fields clear only after success | [ComandaForm.jsx#L25-L47](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/components/ComandaForm.jsx#L25-L47), [ComandaForm.jsx#L91-L93](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/components/ComandaForm.jsx#L91-L93) | Delay or stop the API |
| S7-R6 | `tw.json` and required `data-testid` attributes are present | [tw.json#L1-L7](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/tw.json#L1-L7), [ComandaCard.jsx#L9-L34](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/frontend/src/components/ComandaCard.jsx#L9-L34) | Inspect elements in the browser |
| S7-R7 | Stage documentation and AI log are included | [README.md#L63-L66](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/README.md?plain=1#L63-L66), [etapa-07.md#L1-L19](https://github.com/Dima-Cristina/PetalDesk/blob/3235b2587bdce457524d27001862ede51bf8d203/ai-log/etapa-07.md?plain=1#L1-L19) | Read the files |
| S7-R8 | Stage 7 changes are committed and published | [3235b25](https://github.com/Dima-Cristina/PetalDesk/commit/3235b2587bdce457524d27001862ede51bf8d203) | Commit history |

## Stage 8 verification

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S8-R1 | header navigation changes page without reload | [App.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/App.jsx#L1-L19), [Layout.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/components/Layout.jsx#L24-L50) | click links, watch Network|
| S8-R2 | Order links open details [ComandaCard.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/components/ComandaCard.jsx#L21-L29), [ComandaDetaliuPage.jsx] (https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/pages/ComandaDetaliuPage.jsx#L1-L73) | Click an order name |
| S8-R3 | refresh on the detail URL works; missing id shows an error | [ComandaDetaliuPage.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/pages/ComandaDetaliuPage.jsx#L7-L43) | Refresh `/comenzi/1`; then try `/comenzi/999` |
| S8-R4 | unknown URL shows the app 404 page | [App.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/App.jsx#L6-L17), [/NotFoundPage.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/src/pages/NotFoundPage.jsx#L1-L13) | Inspect stylesheet imports |
| S8-R5 | Stage 8 README and AI log are included | [README.md](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/README.md), [etapa-08.md](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/ai-log/etapa-08.md) | Read |
| S8-R6 | Production build and lint pass | [package.json](https://github.com/Dima-Cristina/PetalDesk/blob/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed/frontend/package.json#L6-L11) | Run `npm run build` and `npm run lint` in `frontend/` |
| S8-R7 | Stage 8 commit and push | https://github.com/Dima-Cristina/PetalDesk/commit/a0bf58fedefcda0aadc53e7d1fd468b5bd5721ed | Read |

## Stage 9 verification

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S9-R1 | `npm run dev` in `backend/` starts the API on 3001 | [backend/package.json](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/backend/package.json#L7-L10), [backend/src/server.js](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/backend/src/server.js#L1-L7) | Run it, open `/health` |
| S9-R2 | All five routes answer with the right codes | [backend/src/routes/comenzi.js](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/backend/src/routes/comenzi.js#L15-L69) | `curl` commands from README |
| S9-R3 | Invalid data returns 400 with a clear message | [backend/src/validation.js](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/backend/src/validation.js#L1-L41) | `POST` with empty `nume` |
| S9-R4 | React app works with json-server removed | [frontend/package.json](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/frontend/package.json#L6-L27), [frontend/src/api.js](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/frontend/src/api.js#L1-L14) | Stop everything except backend |
| S9-R5 | No CORS errors in the browser console | [backend/src/app.js](https://github.com/Dima-Cristina/PetalDesk/blob/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce/backend/src/app.js#L7-L9) | Open browser console |
| S9-R6 | README Stage 9 section + AI log | [README.md](https://github.com/Dima-Cristina/PetalDesk/blob/main/README.md), [ai-log/etapa-09.md](https://github.com/Dima-Cristina/PetalDesk/blob/main/ai-log/etapa-09.md) | Read |
| S9-R7 | Commit "Stage 9" pushed | https://github.com/Dima-Cristina/PetalDesk/commit/edcde0084e6bfbfc9b6eb9b36159ba5c1d6874ce | Verify pushed `Stage 9` commit |

## Stage 10 verification

| ID | Requirement | Where | How to check |
| -- | ----------- | ----- | ------------ |
| S10-R1 | Three tables with primary and foreign keys | [database/schema.sql](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/database/schema.sql#L11-L38) | Inspect tables and foreign keys in MariaDB |
| S10-R2 | Data survives server and container restart | [docker-compose.yml](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/docker-compose.yml#L17-L28) | Restart the backend and database, then refresh |
| S10-R3 | List shows occasion names via LEFT JOIN | [backend/src/routes/comenzi.js](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/backend/src/routes/comenzi.js#L8-L13) | Open the list and inspect occasion labels |
| S10-R4 | Add, edit, toggle and delete work from the UI | [frontend/src/pages/ComandaDetaliuPage.jsx](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/frontend/src/pages/ComenziPage.jsx#L48-L114) | Try every operation |
| S10-R5 | SQL values use parameter placeholders | [backend/src/routes/comenzi.js](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/backend/src/routes/comenzi.js#L19-L94) | Search for placeholders and no client values in SQL text |
| S10-R6 | `.env` is ignored and the app uses a dedicated MariaDB user | [.gitignore](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/.gitignore#L2), [backend/.env.example](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/backend/.env.example#L3-L7) | Read file list and environment settings |
| S10-R7 | Compose starts and reset restores test data | [docker-compose.yml](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/docker-compose.yml#L19-L25), [database/schema.sql](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/database/schema.sql#L40-L48) | Run `down -v`, `up -d` |
| S10-R8 | README Stage 10 section and AI log exist | [README.md](https://github.com/Dima-Cristina/PetalDesk/blob/main/README.md?plain=1#L94-L115), [ai-log/etapa-10.md](https://github.com/Dima-Cristina/PetalDesk/blob/aea7170c6c317c6ee8976a87e292cc9812712f18/ai-log/etapa-10.md?plain=1#L1-L25) | Read |