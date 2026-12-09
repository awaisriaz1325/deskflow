# Handoff

Read README.md and docs/report.md first. Code lives at https://github.com/awaisriaz1325/deskflow (main).

## Done
- Backend (Assignment 3) and frontend (Assignment 4) written and committed.
- Frontend lint, type-check, 7/7 Jest tests and `next build` passed in an earlier session.
- Backend verified on Docker Desktop (2026-12-10), all 7 acceptance points:
  1. `docker compose up -d --build`, all containers up, Kafka healthy
  2. seed, 3. tenant-test (all 404)
  4. Newman: 34 requests, 60 assertions, 0 failures
  5. notification EMAIL SENT, duplicate skipped, FAIL_NOTIFY -> 3 retries -> ticket.events.dlq
  6. socket demo: Acme agent gets ticket:created in <100 ms, Globex agent gets nothing, customer gets ticket:updated
  7. login 429 + Retry-After; Redis stopped -> 200 and /health/ready "degraded"

## Fixed while verifying
- POST /users leaked passwordHash; /demo path broke on Windows
- consumers crashed when started before Kafka/topics (Kafka healthcheck + ensureTopics)
- duplicate script hung on exit (auto-reconnect after intentional disconnect)
- notification consumer skipped events on partitions without a committed offset (now fromBeginning: true; idempotency prevents resends)

## Still to do
- Assignment 3: screenshots for the Word report, Draw.io PNG/PDF export, convert docs/report.md to .docx
- Assignment 4: frontend against the real API, `npm run e2e`, Vercel deployment, add URLs to README
