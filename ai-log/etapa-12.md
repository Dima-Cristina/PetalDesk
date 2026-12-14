# Stage 12: Docker Compose

## Tools
- GitHub Copilot in VS Code

## Work completed
- Added Docker images for the Node API and production React frontend.
- Added Nginx SPA fallback so direct React Router URLs resolve to `index.html`.
- Extended Compose to run MariaDB, API and frontend together, with persistent
  database storage and service healthchecks.
- Kept MariaDB private to the Compose network, avoiding conflicts with host
  port 3306.
- Added an environment template for Compose, documented startup and teardown,
  and added bounded API retries while MariaDB becomes available.

## What I learned
Compose service names provide stable internal DNS names, so the API connects
to MariaDB at `db` while the browser uses the host-published API URL. Vite
embeds its API URL during the frontend build, so it must be supplied as a
build argument rather than only as a runtime container variable.
