# DeskFlow

A multi-tenant support-ticket SaaS. Many companies (tenants) share one deployment; each has admins, agents and customers, and tenant data never mixes.

| Folder | What it is |
| --- | --- |
| `backend/` | Node 22 + Express 5 API, Socket.IO, MongoDB, Redis cache and rate limit, Kafka producer and two consumers (Assignment 3) |
| `frontend/` | Next.js 15 App Router, React 19, TypeScript, Tailwind 4, TanStack Query 5 (Assignment 4) |
| `postman/` | Postman collection with assertions, runnable with Newman |
| `docs/` | Draw.io architecture diagram, the Lab 3 and Lab 4 assignment documents and their screenshots |

## Start everything (5 commands)

Needs Docker and Node 22.

```bash
cp backend/.env.example backend/.env && cp frontend/.env.example frontend/.env.local
docker compose up -d --build
docker compose exec api npm run seed
cd frontend && npm ci && npm run build
npm start
```

Open http://localhost:3000. API: http://localhost:4000. Socket demo page: http://localhost:4000/demo.

Every seeded user has the password `Password123!`:

| Tenant | Admin | Agents | Customers |
| --- | --- | --- | --- |
| Acme | admin@acme.test | agent1@acme.test, agent2@acme.test | customer1@acme.test, customer2@acme.test |
| Globex | admin@globex.test | agent1@globex.test, agent2@globex.test | customer1@globex.test, customer2@globex.test |

## Demonstrations

```bash
docker compose ps                                   # all containers running
docker compose exec api npm run tenant-test         # tenant A cannot touch tenant B (404s)
cd backend && npm install && npm run socket-check   # sockets: right users get events, Globex gets none
docker compose logs -f notification-service         # "EMAIL SENT" lines
docker compose exec api npm run duplicate           # same eventId twice -> one email, one "duplicate event skipped"
npx newman run postman/deskflow.postman_collection.json
docker compose stop redis                           # API still answers, /health/ready says "degraded"
docker compose start redis
```

Dead-letter demo: set `FAIL_NOTIFY=true` in `backend/.env`, run `docker compose up -d notification-service`, change a ticket's status, then read the DLQ:

```bash
docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic ticket.events.dlq --from-beginning
```

## Frontend tests

```bash
cd frontend
npm test            # Jest + React Testing Library
npx playwright install chromium && npm run e2e   # needs the backend running and seeded, and a built frontend
```

## API overview (`/api/v1`)

| Method | Path | Who |
| --- | --- | --- |
| GET | `/plans` | public |
| POST | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` | public |
| GET | `/auth/me`, `/tenants/me` | any user |
| GET, POST | `/tickets` (filters: `status`, `priority`, `assignee`, `q`, `page`, `limit`) | any user (customers see their own) |
| GET | `/tickets/:id`, `/tickets/:id/comments` | any user with access |
| PATCH | `/tickets/:id` (status, priority, assignee) | admin, agent |
| POST | `/tickets/:id/comments` | any user with access |
| GET | `/stats` | any user |
| GET, POST | `/users` | admin |
| PATCH | `/users/:id/role` | admin |
| GET | `/audit` | admin |
| GET | `/health/live`, `/health/ready` | public |

Errors always look like `{ "error": { "code", "message", "details?" } }`.

## Deployment

- Frontend (Vercel): https://deskflow-beta.vercel.app
- Backend: the Docker Compose stack above, exposed over HTTPS with Tailscale Funnel: https://deskflow.tail667cdf.ts.net (works while the host machine and Docker are running).

```bash
tailscale funnel --bg 4000
```

Vercel environment variables (Production): `API_URL=https://<backend>/api/v1` and `NEXT_PUBLIC_SOCKET_URL=https://<backend>`. On the backend, `CLIENT_ORIGIN` lists every allowed frontend origin, comma separated, for example `http://localhost:3000,https://deskflow-beta.vercel.app`.

## Status

- Backend (Assignment 3) verified end to end with Docker: all containers healthy, seed, tenant test (all 404), Newman (34 requests, 60 assertions, 0 failures), two-tenant socket demo, duplicate-event idempotency, FAIL_NOTIFY dead-letter, login 429 with Retry-After, and Redis stopped (200 + `degraded`).
- Frontend (Assignment 4): lint, type-check, 9 Jest tests, build and both Playwright tests pass; the deployed site passes the two-browser acceptance checks (live list and detail updates, optimistic rollback, 403 page).
