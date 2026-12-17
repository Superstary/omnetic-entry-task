# Zentask

A todo app: Symfony 8.2 REST API (`backend/`) and a React 19 frontend (`src/`).
The original assignment follows below this section.

## Setup

1. `docker compose up` starts PHP, nginx and PostgreSQL. The API runs on http://localhost:8080.
   The first start runs `composer install` and the database migrations, so it takes a few minutes.
2. `npm install`, then `npm start` runs the frontend on http://localhost:5173. Vite proxies `/api`
   to the backend, so the app and the API share one origin and the session cookie works without CORS.

Only port 8080 is published. The database is not reachable from the host; open a SQL console with
`docker compose exec database psql -U app app`.

`backend/vendor/` and `backend/var/` live in Docker volumes, not in the project directory, because
file access through the bind mount is slow on Docker Desktop. For code completion in an IDE, copy
the dependencies out with `docker compose cp php:/app/vendor backend/`.

**Windows**: clone the repository into the WSL 2 file system (for example `~/zentask` in Ubuntu) and
run `docker compose up` from a WSL terminal. A clone on the Windows drive (`C:\...`) works, but
every request of the API is much slower, because Docker reads the source code through the
Windows file system.

## OpenAPI schema

- File: [`backend/openapi.yaml`](./backend/openapi.yaml)
- Swagger UI, with examples and "Try it out": http://localhost:8080/api/doc
- JSON: http://localhost:8080/api/doc.json

The schema is generated from the PHP attributes of the controllers and DTOs. After an API change,
`npm run api:generate` writes `backend/openapi.yaml` and generates the frontend client
(`src/api/generated/`) from it. A backend test fails when `openapi.yaml` is out of date.

## Tests and checks

```sh
# frontend
npm run lint && npm run format:check && npm run typecheck && npm test

# backend: PHP-CS-Fixer, PHPStan (level max), container and YAML lint, PHPUnit
docker compose exec php composer check
```

Backend tests run against a separate database (`app_test`) and roll back every test, so they never
change the data of the app.

## Decisions

- **Session**: a cookie (`HttpOnly`, `SameSite=Lax`) with the session stored in PostgreSQL, so it
  survives a restart of the PHP container. It expires after 7 days without a request. The cookie
  is a browser session cookie: there is no "remember me". The frontend asks `GET /api/me` whether
  the user is logged in, because JavaScript cannot read the cookie.
- **CSRF**: requests that change data must come from the app itself (`Sec-Fetch-Site` or `Origin`),
  checked by Symfony's `SameOriginCsrfTokenManager`. Clients other than browsers send a random value
  of at least 24 characters in the `csrf-token` header, for example
  `curl -H "csrf-token: $(openssl rand -hex 16)" ...`.
- **Task keys** (`ZEN00001`): a per-user counter on the user row, read with `SELECT ... FOR UPDATE`,
  so concurrent requests never get the same number, and a deleted key is never reused. The prefix
  and the digit count are parameters in `backend/config/services.yaml`.
- **Rate limits**: 5 failed logins per minute for a username from one IP (Symfony
  `login_throttling`), and 10 registrations per hour from one IP (`#[RateLimit]`). Both answer 429
  with `Retry-After`.
- **Errors**: every API error is a Problem (RFC 9457) with a stable `code`, which the frontend
  translates. Invalid fields get one error each.
- **Usernames**: register trims the username, which has 3 to 180 characters. Usernames are case
  sensitive (`Dave` and `dave` are two users), which keeps the lookup a plain unique index. Login
  compares the username exactly; the frontend trims it before it sends it.
- **Passwords**: at least 8 characters and at most 4096 bytes (the limit of the password hasher),
  with an uppercase letter, a digit and a special character. Stored as a bcrypt hash by Symfony's
  password hasher.

## Known limitations

- Two tabs that edit the same task at the same time: the last save wins. Optimistic locking (a
  version per task) would detect it, but the assignment does not ask for it.

## Production

The containers run with `APP_ENV=dev`. Production needs:

- `APP_ENV=prod` and its own `APP_SECRET` (in `backend/.env.local` or the Symfony secrets vault).
- `SYMFONY_TRUSTED_PROXIES` when the app runs behind a reverse proxy or load balancer. The rate
  limits count per client IP: without it, every client has the IP of the proxy and shares one limit.
- A shared `LOCK_DSN` (for example `postgresql+advisory://...`) when more than one PHP server runs.
  The rate limiters lock their counters, and the default `flock` locks only within one server.

---

> Quick Overview
> **The repository**
> A React scaffold built on Vite with TypeScript. There is no backend
> prepared — that's up to you.

**The app**<br/>
This is what you will build: open `prototype/index.html` in your browser — a
clickable preview with mocked data, handed over the same way our product team
hands work to us.

**Use of AI** <br/>
We advise you to use AI tools (Claude, Copilot, Cursor, …) — we do, daily.
But submit only code you own: in the interview you will extend this exact
project live.

**Scope & quality** <br/>
Build exactly what's listed — nothing more. No extra features, no
over-engineering. We grade quality, not quantity: show us the best code you
can write.

![Zentask](./src/assets/readme/banner.png)

## Backend

Build your own REST API. From scratch.

- **PHP is strongly advised** — it is our stack (Symfony welcome). If you
  really don't work with PHP, use your preferred technology.
- **Auth is cookie-based**: register, login, logout. No tokens in
  `localStorage`, CSRF protection is a bonus.
- **Todos belong to users**: full CRUD + complete/incomplete, and a user can
  only ever see or touch their own todos.
- **Each todo gets a Jira-like key** (e.g. `ZEN00001`): prefix and digit count
  are set in backend config. Keys are per user, sequential, unique and never
  reused. Generate them in application code: no DB auto-increment, sequences,
  triggers or stored procedures.
- **OpenAPI schema is a required deliverable**: document your API
  and tell us in the README where to find it.
- **Persistence is your choice** — pick something you can defend.
- **`docker compose up` must start your backend (and database)**. If we can't
  run it in 5 minutes, we can't review it.

## Frontend

Build it against your own API, matching the prototype in `prototype/index.html`.

1. Login and register pages
2. A todo list with all todos of the logged-in user
3. Each todo has a quick actions button revealing delete and complete
4. Clicking a todo opens the todo detail page
5. The detail shows the todo in full length, with edit, delete, and
   mark-as-completed actions
6. The task form tracks unsaved changes: Save/Create stays disabled until the
   form is valid and actually differs from the saved values — reverting your
   edits re-disables it. Discard restores the saved values.

#### Technical requirements

- **Stateful fetching**: loading, error, and success states are handled.
- **Error handling**: failed requests surface to the user.
- **Component system**: basic building blocks (Button, Checkbox, Card…).
- **A tested utility function**: at least one utility covered with Jest.

#### Tooling

- Design tokens (colors, typography) live in `src/theme/tokens.ts` — wire them into any styling solution you like
- For unit testing, [Jest](https://jestjs.io/) is already installed
- Use our prettier, eslint, and typescript config for static testing
  `npm run lint`, `npm run format:check`, `npm run typecheck`

## Before you submit

Make sure every box ticks — on a clean machine, not just yours:

- [ ] `docker compose up` starts your backend — PHP or Node — together with its database
- [ ] `npm install`, then `npm start` runs the frontend (on `http://localhost:5173`) against it
- [ ] All tests pass: `npm test`
- [ ] Lint, formatting and types are clean: `npm run lint && npm run format:check && npm run typecheck`
- [ ] Your README explains the setup and where the OpenAPI schema lives

Feel free to update the README with any notes, feedback or comments.

**That's it! Good luck!**
