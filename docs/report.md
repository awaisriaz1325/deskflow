# DeskFlow – Report Draft

Copy these sections into the Word report and add your screenshots where it says **[Screenshot]**.

---

## Part A – Assignment 3: Backend

### Architecture

**[Screenshot]** Export `docs/architecture.drawio` (File → Export as → PNG) and insert it here.

**[Screenshot]** `docker compose ps` with mongo, redis, kafka, api, notification-service and audit-service all running.

### 1. REST API and Authentication

The API is versioned under `/api/v1` and split into layers: routes pick the URL and the access rule, controllers validate input with zod and shape the response, services hold the business logic, and models describe the data. Every error goes through one error handler, so clients always get the same shape: `{ error: { code, message, details } }`. Passwords are hashed with bcrypt. Login returns a 15-minute JWT access token and a random refresh token. Only a SHA-256 hash of the refresh token is stored, so a database leak does not expose usable tokens. Each refresh deletes the old session and creates a new one (rotation), so a stolen refresh token works at most once. Logout deletes the session. The status workflow is a small map (`open → in_progress → resolved → closed`), and any other move returns 409.

**[Screenshot]** Postman: register, login, RBAC rejection (403), validation error (400) showing the error format.

### 2. Multi-Tenancy

The tenantId always comes from the verified JWT, never from the request body. The `authenticate` middleware stores it in an `AsyncLocalStorage` context, and one Mongoose plugin (`tenantPlugin`) reads that context. The plugin adds `tenantId` to every find, count, update, delete and aggregate, and stamps it on every new document. Because this happens in one place, a developer cannot forget the filter in a new query. A request for another tenant's ticket simply finds nothing, so the API answers 404 and does not even reveal that the id exists. A compound unique index `{ tenantId, number }` gives each tenant its own ticket numbers 1, 2, 3…

**[Screenshot]** Output of `npm run tenant-test` (all PASS).

### 3. Real-Time Communication

Every socket must send a valid JWT in the handshake, or the connection is rejected. Each socket joins `tenant:<id>` and `user:<id>`. Agents and admins also join `staff:<id>`, and agents join `agents:<id>`, which is used for the online-agents list. Ticket events go to the staff room, the ticket owner's room and the ticket room, so a customer only hears about their own tickets and another tenant hears nothing. A socket can only join `ticket:<id>` after the server checks that the user may see that ticket. After a reconnect, the client emits `sync` and receives a fresh snapshot through the acknowledgement, and the connection handler puts it back in its rooms automatically.

**[Screenshot]** Two-tenant socket demo (http://localhost:4000/demo in three windows: Acme customer, Acme agent, Globex agent).

### 4. Redis: Caching and Rate Limiting

`GET /tickets` and `GET /stats` are cached for 60 seconds. The key contains the tenant, a tenant cache version, the viewer (customers get their own key because they see fewer tickets) and the full query string. Every write increments the tenant's cache version, which makes all of that tenant's old keys unreachable at once. They then expire on their own after their TTL. This is simpler and faster than searching for keys to delete. The response carries `X-Cache: HIT` or `MISS`. Login attempts are counted per IP and email with `INCR` + `EXPIRE`, and the sixth attempt in a minute gets 429 with `Retry-After`. Every Redis call goes through `safely()`, which returns a fallback when Redis is down. The client is created with the offline queue disabled, so commands fail immediately instead of waiting. The API keeps working without cache or rate limiting, and `/health/ready` reports `degraded`.

**[Screenshot]** X-Cache MISS, then HIT, then MISS after an update.
**[Screenshot]** Sixth login gets 429 with Retry-After.
**[Screenshot]** Redis stopped: API returns 200 and `/health/ready` shows `degraded`.

### 5. Event Streaming with Kafka

After each successful write the API publishes an event (`eventId`, `type`, `tenantId`, `ticketId`, `occurredAt`, `payload`) to `ticket.events`, which has 3 partitions. The message key is the ticketId. Kafka sends messages with the same key to the same partition, and a partition keeps its order, so all events of one ticket are processed in the order they happened while different tickets are processed in parallel. Publishing is fire-and-forget: if Kafka is down, the event is skipped with a warning and the HTTP request still succeeds. The notification consumer is idempotent because Kafka guarantees at-least-once delivery, so the same event can arrive twice after a rebalance or retry. Before sending, it checks the `processedEvents` collection, whose `eventId` index is unique. It retries 3 times with exponential back-off (1 s, 2 s) and then sends the event to `ticket.events.dlq`. `FAIL_NOTIFY=true` forces the failure. The audit consumer upserts each event by eventId into `auditLogs`, which is also idempotent, and `GET /api/v1/audit` exposes it to admins, tenant-scoped by the same plugin.

**[Screenshot]** Notification log showing one EMAIL SENT and one "duplicate event skipped" after `npm run duplicate`.
**[Screenshot]** `GET /api/v1/audit` output.
**[Screenshot]** A message read from `ticket.events.dlq`.

### 6. Health, Documentation and Setup

`/health/live` only says the process is running. `/health/ready` checks MongoDB, Redis and Kafka. MongoDB down means `down` (503) because nothing works without it. Redis or Kafka down means `degraded` (200) because the API still serves requests. Every request is logged as JSON by pino with a correlation id, taken from `X-Request-Id` or generated, and returned in the response header so a request can be traced across logs. The README starts everything in five commands, and the seed creates Acme and Globex with one admin, two agents, two customers and five tickets each.

---

## Part B – Assignment 4: Frontend

### Rendering strategy table

| Page | Strategy | Build symbol | Why |
| --- | --- | --- | --- |
| `/` | SSG | ○ | Marketing content is the same for everyone, so it is built once and served from the CDN. |
| `/pricing` | ISR (120 s) | ○ with Revalidate 2m | Plans change rarely; regenerating every 2 minutes keeps it fresh without a request per visitor. |
| `/login`, `/register` | SSG + client form | ○ | The shell is static; only the form is interactive. |
| `/dashboard` | SSR | ƒ | Shows live per-tenant numbers for the logged-in user, so it must render per request. |
| `/tickets` | Dynamic shell + client fetching (TanStack Query) | ƒ | Filters, search and pagination change on the client; the layout checks the session on the server. |
| `/tickets/[id]` | SSR + client island | ƒ | Server loads the ticket (and calls `notFound()`), the client handles optimistic status changes and comments. |
| `/admin/users` | SSR | ƒ | Role is checked on the server; non-admins get the 403 page. |

**[Screenshot]** `npm run build` output next to this table.

### Backend choice

I reused my Assignment 3 Express backend and added `GET /api/v1/plans`. It already had the whole contract (auth with refresh rotation, the ticket workflow with 409, stats, users and roles), and Socket.IO was already there for live updates, so no second backend was needed.

### How tokens are stored and protected

The access and refresh tokens are stored only in `httpOnly`, `SameSite=Lax` cookies (`Secure` in production) and never in localStorage, so JavaScript in the page cannot read them and an XSS bug cannot steal them. Login and register are Server Actions that set these cookies on the server. Next.js middleware protects `/dashboard`, `/tickets` and `/admin`. When the access cookie has expired, it uses the refresh cookie to get a new pair (rotation) before the page renders. Every protected layout also checks the session on the server (`requireSession`), so hiding buttons is never the only protection. Client components call the backend through a Next.js route handler (`/api/proxy/...`) that attaches the token on the server. For the Socket.IO handshake, the browser asks `/api/socket-token` for the short-lived access token and keeps it in memory only.

### How tenants are kept separate

The frontend never sends a tenantId. The backend reads it from the verified JWT and the Mongoose tenant plugin adds it to every query, so even a modified request cannot reach another tenant's data. Socket events are sent only to rooms of the same tenant.

### Screenshots checklist

- Every page, as a customer and as an agent or admin where the page differs (navigation, status control, Users link).
- `/admin/users` as a customer → 403 page.
- Live update: the customer creates a ticket and it appears in the agent's list without a refresh. The agent changes the status and the customer's detail page updates.
- Optimistic update: choose an invalid status (for example open → closed). The select changes immediately, then rolls back and shows the inline 409 error.
- `npm test` (Jest), `npm run e2e` (Playwright), `npx newman run postman/deskflow.postman_collection.json`.
- A passing GitHub Actions run.
- Vercel deployment page and the site opened on another device.
