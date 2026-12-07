# Stage 10: AI log

## Tools
- GitHub Copilot in VS Code

## Conversations
- (Stage 10: MariaDB persistence, Docker Compose, parameterized CRUD and detail-page editing for PetalDesk)

## Key requests
### 1. MariaDB schema and Docker
- Asked: move the PetalDesk backend from in-memory data to MariaDB in Docker
- Got: `docker-compose.yml`, root and backend `.env.example` files, and `database/schema.sql`
- Adapted the data model to `comenzi`, `ocazii` and `users`, with primary keys, foreign keys, ENUM and BOOLEAN columns

### 2. Database-backed Express routes
- Asked: use a connection pool and complete CRUD operations
- Got: `backend/src/db.js`, a MariaDB startup check, parameterized queries and a LEFT JOIN in `backend/src/routes/comenzi.js`
- Added `/ocazii` and converted foreign-key database errors into HTTP 400 responses

### 3. Reusable form and detail editing
- Asked: add occasion selection and editing to the React frontend
- Got: a reusable `ComandaForm`, occasion labels on cards, and edit/delete controls on `ComandaDetaliuPage`

## What I learned / what did not work
I learned that MariaDB values for BOOLEAN are returned as 0 or 1 and must be converted with `Boolean(...)`. I also learned that Docker initialization SQL runs only on a new volume, so schema changes require `docker compose down -v` followed by `docker compose up -d`. SQL values must always be passed as parameters; only validated column names may be used to build a dynamic UPDATE clause.
