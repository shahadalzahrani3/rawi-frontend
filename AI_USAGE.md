# AI Usage Log – Rawi

This file records where AI tools were used in the project, what they produced, and what the team member changed or checked. Full evidence (prompts, outputs, before/after) is in each phase's AI declaration PDF and evidence ZIP on Blackboard.

> Security rule followed: no database connection strings, passwords, API keys or `.env` content were pasted into AI tools. Where a secret appears in evidence it is shown as `[REDACTED]`.

## Phase 4 – Front-End

| Member | Part | Tool | How AI was used | What the member did |
| --- | --- | --- | --- | --- |
| Norah Aljammaz | Narrator pages | Claude (Opus 5.5) | Read the Phase 3 requirements (FR-N1–N11), the Figma frames and the team repo; produced a first draft of the narrator pages; explained React patterns; helped debug layout (mobile overflow) and write the README. | Rebuilt the pages herself step by step, one commit per step, with her own comments; matched the Figma frames; tested in the browser; fixed file locations and review issues. |

## Phase 5 – Back-End

| Member | Part | Tool | How AI was used | What the member did |
| --- | --- | --- | --- | --- |
| Norah Aljammaz | Setup & database (Member 1) | Claude (Opus 5.5) | Explained the Express folder structure (server.js / app.js / routes / controllers / config); drafted the health route, MongoDB connection, Mongoose schemas (from the Phase 3 FRs and the front-end data), error-handling middleware, seed script, `.env.example` and README setup section; helped debug errors (port 5000 used by macOS AirPlay, `querySrv EBADRESP`, Atlas IP access list). | Created the Atlas cluster, database user and network rules herself; typed and committed each step on a feature branch with her own comments; ran and tested every step locally (health check, DB connection, seed); reviewed the schemas with the team; rotated the database password after it was shown in a screenshot. |
| Shahad Alzahrani | Authentication & security (Member 2) | Claude (Sonnet 5.5) | Read the team repo; help me wrote the authentication code (password and token helpers, validation, middleware, controller, routes) and the front-end connection for register, activation, login and logout; tested them with a stand-in database; drafted the README authentication section, pull request descriptions and this row; prepared the blank AI declaration form; gave step-by-step Git and Postman guidance and checked the pushed files. | Created the branches; added the code files and edits; set up the private `.env`; ran the app with the real database; tested the API in Postman and register, activation and login in the browser; committed, pushed and merged. |
| Fatema Algadihi | Book projects API and front-end connection (Member 3) | Claude (Sonnet 5.5), GitHub Copilot | Claude wrote the project controller, routes, API client, updated Upload Book and My Books pages, test file and this documentation, and guided Git and debugging. Copilot helped with a merge conflict and finding a missing secret. | Created the branch, added the code, set up the local `.env`, fixed setup errors, tested the endpoints and pages, committed and pushed. |
| Raghad Murayh | Admin, auditions, voice samples, deliveries, payments and notifications APIs (Member 4) | ChatGPT | Backend API implementation and debugging assistance for Admin, Auditions, Voice Samples, Deliveries, Payments, and Notifications. | Implemented the assigned Phase 5 backend APIs for Admin, Auditions, Voice Samples, Deliveries, Payments, and Notifications. Verified the implementation by running the backend, confirming the MongoDB connection, testing authentication and Admin API requests, and checking role-based access. |

## Phase 6 – Deployment

| Member | Part | Tool | How AI was used | What the member did |
| --- | --- | --- | --- | --- |
| Norah Aljammaz | Back-end deployment, production database & environment variables (Member 1) | Claude (Opus 5.5) | Planned the deployment steps on Render; drafted the production changes to `app.js` (helmet, trust proxy, multi-origin CORS, 1 MB body limit) and the Node `engines` setting; explained how to set up a separate production database and user on Atlas, seed it without saving the secret, and resolve the merge conflicts with the auth branch; drafted the README deployment section. Checked the public repo history for committed secrets (none found). | Created the `rawi_prod` database user and connection string herself (never shared with the AI); created the Render web service and entered all environment variables (MongoDB URI, NODE_ENV, CLIENT_URL, JWT secret) herself; seeded the production database; resolved the merge conflicts; tested the live `/api/health` over HTTPS; merged each step through a pull request. |
