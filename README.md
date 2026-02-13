# Email Cadence Monorepo

This repository contains a minimal TypeScript monorepo implementing the Email Cadence assessment.

Structure:

- `apps/web` – Next.js frontend (JSON editor + controls)
- `apps/api` – NestJS API exposing cadence and enrollment endpoints
- `apps/worker` – Temporal worker implementing workflows and activities

Placeholders / Environment

- Temporal connection settings are expected as environment variables when using the Temporal client/worker:
	- `TEMPORAL_CONNECTION` (placeholder)
	- `TEMPORAL_NAMESPACE` (placeholder)
	- `TASK_QUEUE` (defaults to `email-cadence`)

Install and run (root using npm workspaces):

```powershell
npm install
npm run dev
```

This runs `apps/web`, `apps/api`, and `apps/worker` concurrently.

API endpoints (running on http://localhost:3333):

- `POST /cadences` – Create cadence (body: cadence JSON as described in Task.md)
- `GET /cadences/:id` – Get cadence
- `PUT /cadences/:id` – Update cadence definition
- `POST /enrollments` – Start enrollment: body `{ cadenceId, contactEmail }` (starts workflow)
- `GET /enrollments/:id` – Get enrollment state
- `POST /enrollments/:id/update-cadence` – Update in-flight cadence (body `{ steps }`)

Notes

- The SEND_EMAIL activity is a mock that logs and returns success.
- The Temporal worker and API will attempt to use Temporal if environment variables are configured; otherwise the API simulates behavior in-memory for evaluation and local testing.

See each app's README for app-specific notes.
 
Per-app notes

- `apps/api`: uses SQLite (`data.sqlite`) for persistence. If `TEMPORAL_CONNECTION` is set, API will start and query Temporal workflows; otherwise it runs a local in-process runner for end-to-end behavior.
- `apps/worker`: Temporal worker. Runs only when Temporal server is reachable.
- `apps/web`: Next.js minimal UI.

Demo script: see `DEMO.md` for example API calls and steps to run Temporal locally.
