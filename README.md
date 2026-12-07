# Rawi (راوي)

## Project Description

Rawi is a web platform that connects authors with narrators to turn written books into audiobooks.

Authors can upload their books and review narrator auditions, while narrators can browse available projects, submit voice samples, and manage their work. Administrators can manage users and monitor platform activities.

This project was developed as part of SWE363 – Web Engineering, Phase 4 (Front-End Implementation).

## Team Members

- Shahad Alzahrani – Homepage, Login, Registration, and Navigation
- Fatema Algadihi – Author Pages
- Norah Aljammaz – Narrator Pages
- Raghad Murayh – Admin Pages

## Technologies Used

- React
- Vite
- JavaScript
- CSS
- React Router

## Installation and Running Instructions

1. Clone the repository:

   ```bash
   git clone https://github.com/shahadalzahrani3/rawi-frontend.git
   ```

2. Open the project folder:

   ```bash
   cd rawi-frontend
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in the terminal, usually:

   http://localhost:5173/

6. Run the back-end API (needed for login and all data). Full steps are in **Back-End (Phase 5) → Setup** below. In short:

   ```bash
   cd server
   npm install
   cp .env.example .env   # then add your MongoDB Atlas URI and a JWT_SECRET
   npm run seed           # optional demo data
   npm run dev            # API on http://localhost:5001/api
   ```

   The live API is at https://rawi-api-nbff.onrender.com/api (the first request can take ~50 seconds while the free server wakes up).

## Main Features

### Homepage
- Introduction to the Rawi platform
- Navigation between pages
- Links to login and registration

### Authentication
- User registration
- Login
- Account activation
- Password recovery
- Navigation to dashboards based on user roles

### Author
- Author Dashboard
- View and manage books
- Upload books
- Review narrator auditions
- Manage author profile

### Narrator
- Narrator Dashboard
- Manage narrator profile
- Upload and manage voice samples
- Browse available projects
- View project details
- Submit and manage auditions
- Track current projects
- View payments

### Admin
- Admin Dashboard
- Manage users
- Manage platform content
- Monitor platform activities

## User Roles

The platform includes the following roles:

1. Author – Uploads books and manages audiobook projects.
2. Narrator – Browses projects, submits auditions, and manages narration work.
3. Admin – Manages users and platform activities.

## Website Design

The frontend was developed using React and CSS, following the team's medium-fidelity Figma wireframes.

The website includes:
- Arabic interface
- Consistent colors and typography
- Navigation between pages
- Organized dashboards for different user roles
- Responsive page layouts

## Current Limitations

- File uploads are not stored yet: audio and book files are saved as links (`audioUrl`, `bookFileUrl`), and the demo data uses placeholder paths.
- Payments are recorded in the database (amount, 15% commission, narrator amount) but no real payment is processed.
- Account activation returns the activation token in development instead of sending an email.
- The free Render server sleeps after 15 minutes without traffic, so the first request can be slow.

## Course Information

Course: SWE363 – Web Engineering

Project: Rawi (راوي)

Milestone: Phase 4 – Front-End Implementation# Rawi (راوي)

## Back-End (Phase 5)

The back-end lives in the `server/` folder. It is a Node.js + Express REST API connected to a MongoDB Atlas database with Mongoose.

### Tech stack
| Part | Tool |
| --- | --- |
| Runtime | Node.js 20+ (tested on 22) |
| Framework | Express 5 (ES modules) |
| Database | MongoDB Atlas + Mongoose |
| Other | dotenv, cors, bcryptjs, nodemon (dev) |

### Folder structure
```
server/
├── .env.example          # template for environment variables (copy to .env)
├── package.json
└── src/
    ├── server.js         # starts the app: connects to MongoDB, then listens
    ├── app.js            # builds the Express app: middleware, routes, error handling
    ├── seed.js           # fills the database with demo data (npm run seed)
    ├── config/db.js      # MongoDB connection
    ├── routes/           # URL paths → controller functions
    ├── controllers/      # the logic for each request
    ├── models/           # Mongoose schemas
    ├── middleware/       # notFound (404) and errorHandler
    └── utils/            # AppError and validation helpers
```

### Setup (run locally)

**Prerequisites:** Node.js 20 or newer, npm, and a free MongoDB Atlas account. Nothing else needs to be installed (MongoDB runs in the cloud).

1. **Clone the repo and install the back-end packages**
   ```bash
   git clone https://github.com/shahadalzahrani3/rawi-frontend.git
   cd rawi-frontend/server
   npm install
   ```
2. **Create a MongoDB Atlas database**
   1. Sign in at [cloud.mongodb.com](https://cloud.mongodb.com) and create a free **M0** cluster.
   2. **Database Access** → *Add New Database User* → username + autogenerated password, role *Read and write to any database*.
   3. **Network Access** → *Add IP Address* → add your current IP (or `0.0.0.0/0` to allow any IP).
   4. **Connect** → *Drivers* → copy the connection string.
3. **Create your `.env` file**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and paste your connection string into `MONGODB_URI`, replacing `<password>` with your database user's password and adding `/rawi` before the `?` so the database is called `rawi`.
   `.env` is in `.gitignore` and must never be committed.
4. **(Optional) Add demo data**
   ```bash
   npm run seed
   ```
5. **Start the server**
   ```bash
   npm run dev      # development (restarts on save)
   npm start        # normal start
   ```
   You should see `MongoDB connected: rawi` and `Server running on http://localhost:5001`.
6. **Check it works:** open <http://localhost:5001/api/health>. Expected response:
   ```json
   { "status": "ok", "database": "connected", "time": "..." }
   ```
7. **Run the front-end** in a second terminal from the repo root: `npm install` then `npm run dev` (opens on <http://localhost:5173>).

### Environment variables
| Variable | Required | Example | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5001` | Port the API listens on (default 5001) |
| `MONGODB_URI` | Yes | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/rawi?retryWrites=true&w=majority` | MongoDB Atlas connection string |
| `CLIENT_URL` | No | `http://localhost:5173` | Front-end address allowed by CORS |
| `NODE_ENV` | No | `development` | `production` hides error details from responses |
| `JWT_SECRET` | Yes | `<random text, 32+ characters>` | Signs login and activation tokens |
| `JWT_EXPIRES_IN` | No | `1d` | How long a login lasts |

### Demo accounts (after `npm run seed`)
All demo accounts use the password `Rawi@1234`.

| Role | Email |
| --- | --- |
| Admin | admin@rawi.test |
| Author | author@rawi.test, author2@rawi.test |
| Narrator | narrator@rawi.test, narrator2@rawi.test |

### Common problems
| Problem | Fix |
| --- | --- |
| Server prints "Server running" then exits, or port 5000 is busy (macOS) | macOS AirPlay Receiver uses port 5000. We use `PORT=5001`. |
| `querySrv EBADRESP` or `querySrv ENOTFOUND` | Your network blocks the SRV DNS lookup. In Atlas → Connect → Drivers, use the **legacy** connection string (starts with `mongodb://`, lists three hosts) and add `/rawi` before the `?`. Or change your DNS to 8.8.8.8. |
| `Could not connect to any servers ... IP that isn't whitelisted` | Add your IP in Atlas → **Network Access**. |
| `MONGODB_URI is missing` | You did not create `.env` (step 3). |
| `Cannot GET /` | Normal: the API has no page at `/`. Use `/api/...` routes. |

### Deployment (Phase 6)

| Part | Where | URL |
| --- | --- | --- |
| Front-end | Vercel | https://rawi-frontend.vercel.app |
| Back-end API | Render (free web service) | https://rawi-api-nbff.onrender.com/api |
| Health check | Render | https://rawi-api-nbff.onrender.com/api/health |
| Database | MongoDB Atlas (M0 cluster), database `rawi_prod` | — |

> **Note:** the back-end is on Render's free plan, which sleeps after 15 minutes without traffic. To prevent this, an **UptimeRobot** monitor calls `/api/health` every 5 minutes, which keeps the API awake and alerts us if it goes down. If the monitor is ever paused, the first request can take about 50 seconds while the server wakes up.

#### How the back-end is deployed
1. Render → **New Web Service** → connected to this GitHub repository, branch `main`.
2. Settings: **Root Directory** `server`, **Build Command** `npm install`, **Start Command** `npm start`, Node 20+ (from `engines` in `server/package.json`), region Frankfurt.
3. **Health Check Path** `/api/health`: Render only marks a deploy "Live" if this returns 200 (server running **and** database connected).
4. Environment variables are set in Render → **Environment** (never in the code). Render sets `PORT` itself.
5. To redeploy after new changes are merged into `main`: Render → **Manual Deploy** → **Deploy latest commit**.
#### How the front-end is deployed
1. Vercel → **Add New Project** → this GitHub repository, branch `main`, framework **Vite** (build `npm run build`, output `dist`).
2. `vercel.json` sends every path to `index.html`, so refreshing a page like `/narrator/projects` works.
3. Environment variable on Vercel: `VITE_API_URL` = `https://rawi-api-nbff.onrender.com/api`. Locally the front-end falls back to `http://localhost:5001/api`.
4. The Vercel address is added to the back-end's `CLIENT_URL`, so CORS allows it. Every merge into `main` redeploys the front-end automatically.

#### Live flow
Front-end (Vercel, HTTPS) → API (Render, HTTPS) → MongoDB Atlas (`rawi_prod`). Log in with any demo account above to try it.

#### Production database
- Separate database **`rawi_prod`** on the same Atlas cluster, so local testing (`rawi`) never touches live data.
- Separate database user **`rawi_prod`** used only by Render; each developer has their own user for local work.
- Atlas **Network Access** allows `0.0.0.0/0` because Render's free plan has no fixed IP; access is still protected by the username/password and TLS.
- Demo data was loaded once with `npm run seed`, pointing `MONGODB_URI` at the production database for that command only.

#### Production environment variables (Render)
| Variable | Value in production |
| --- | --- |
| `MONGODB_URI` | Atlas connection string for user `rawi_prod`, database `rawi_prod` (secret) |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | Allowed front-end address(es), comma-separated |
| `JWT_SECRET` | Random 96-character secret, different from development (secret) |
| `JWT_EXPIRES_IN` | `1d` |
| `VITE_API_URL` (Vercel, front-end) | `https://rawi-api-nbff.onrender.com/api` |

#### Security
- **HTTPS** everywhere: Render provides the TLS certificate; the app uses `trust proxy` so Express knows requests came over HTTPS.
- **helmet** adds secure HTTP headers and hides `X-Powered-By`.
- **CORS** only allows the front-end URLs in `CLIENT_URL`.
- **Secrets** live only in `.env` (git-ignored) locally and in Render's Environment settings in production; none are in the repository.
- **Errors**: in production the error handler hides stack traces and internal messages.
- Request bodies are limited to 1 MB.
- **Rate limiting**: 30 login/register requests per 15 minutes per IP (on top of the 5-wrong-password account lock), and 500 API requests per 15 minutes per IP.

### Database models
| Model | Collection | What it stores | Main requirements |
| --- | --- | --- | --- |
| User | users | Authors, narrators and admins (role, status, profile, hashed password) | FR-A1, FR-A2, FR-N1, FR-N11, FR-D1–D3 |
| Project | projects | Book projects: details, audition passage, narration requirements, approval status | FR-A3–A5, FR-N3–N5, FR-D4, FR-D5 |
| Audition | auditions | A narrator's audition for a project and its status | FR-N6, FR-N7, FR-A8–A10 |
| VoiceSample | voicesamples | Narrator profile samples | FR-N2, FR-A7 |
| Delivery | deliveries | Chapter recordings and author review after selection | FR-N8, FR-N9, FR-A11 |
| Payment | payments | Payment, 15% platform commission, narrator amount | FR-A11, FR-N10 |
| Notification | notifications | In-app notifications | — |

### Error responses
Every error returns JSON in the same shape:
```json
{ "status": "error", "message": "Validation failed", "details": [{ "field": "title", "message": "Title is required" }] }
```
| Status | When |
| --- | --- |
| 400 | Missing / invalid fields, invalid id, broken JSON |
| 401 / 403 | Not logged in / not allowed (role) |
| 404 | Item or route not found |
| 409 | Duplicate value (e.g. email already registered) |
| 500 | Unexpected server error (details hidden in production) |

### API documentation
Base URL (local): `http://localhost:5001/api`

#### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | No | Checks the server and database connection |

**Response 200**
```json
{ "status": "ok", "database": "connected", "time": "2026-12-05T10:00:00.000Z" }
```
**Response 503** (database disconnected)
```json
{ "status": "error", "database": "disconnected", "time": "..." }
```

<!-- Each member adds their endpoints below using this template:

#### <Feature name> (Member X)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/projects` | Author | Create a project (saved as draft) |

**Request body**
```json
{ "title": "Sands of Memory", "description": "...", "genre": "Fiction", "budget": 4000 }
```
**Response 201**
```json
{ "status": "success", "data": { ... } }
```
**Errors:** 400 missing fields · 401 not logged in · 403 not an author
-->
#### Authentication (Member 2 - Shahad Alzahrani)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | Create an author or narrator account (starts inactive) |
| POST | `/auth/activate` | No | Activate the account with the activation token |
| POST | `/auth/login` | No | Log in and get a token |
| GET | `/auth/me` | Logged in | Get the current user |

Generate `JWT_SECRET` with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**POST `/auth/register` request**
```json
{ "fullName": "Sara Test", "email": "sara.test@example.com", "phone": "0551234567", "password": "Passw0rd1", "role": "author" }
```
**Response 201** (`activationToken` is returned in development only, because there is no email service yet)
```json
{ "status": "success", "data": { "user": { "id": "...", "fullName": "Sara Test", "email": "sara.test@example.com", "phone": "0551234567", "role": "author" }, "activationToken": "..." } }
```
**Errors:** 400 missing or invalid fields · 409 email already registered

**POST `/auth/activate` request**
```json
{ "token": "<activationToken>" }
```
**Response 200**
```json
{ "status": "success", "data": { "message": "Account activated" } }
```
**Errors:** 400 token missing, invalid, expired or already used

**POST `/auth/login` request**
```json
{ "email": "sara.test@example.com", "password": "Passw0rd1" }
```
**Response 200**
```json
{ "status": "success", "data": { "token": "...", "user": { "id": "...", "fullName": "Sara Test", "email": "sara.test@example.com", "phone": "0551234567", "role": "author" } } }
```
**Errors:** 400 missing fields · 401 wrong email or password · 403 account inactive, suspended or deactivated · 429 too many attempts (5 wrong passwords lock the account for 1 minute)

**GET `/auth/me`** with header `Authorization: Bearer <token>`

**Response 200**
```json
{ "status": "success", "data": { "user": { "id": "...", "fullName": "Sara Test", "email": "sara.test@example.com", "phone": "0551234567", "role": "author" } } }
```
**Errors:** 401 no token or invalid token · 403 account not active

**Protecting other routes (for the team)**
```js
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

router.post("/", requireAuth, requireRole("author"), createProject);
```
In the controller, `req.user` is the logged-in user.

#### Book projects (Member 3 - Fatema Algadihi)
All routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| POST | `/projects` | Author | Create a book project (saved as draft) |
| GET | `/projects/mine` | Author | List own projects |
| GET | `/projects` | Narrator, Admin | List approved, visible projects (`?genre=`, `?dialect=`) |
| GET | `/projects/:id` | Owner, Admin, Narrator (approved or selected) | View one project |
| PUT | `/projects/:id` | Owner | Edit (draft, pending or rejected); returns it to draft |
| PATCH | `/projects/:id/submit` | Owner | Send a draft or rejected project for approval |
| DELETE | `/projects/:id` | Owner | Delete (not in progress or completed) |

**Example request: `POST /projects`**
```json
{ "title": "Test book", "description": "A short test", "genre": "رواية", "budget": 1000 }
```
**Response 201** (shortened)
```json
{ "status": "success", "data": { "project": { "_id": "...", "title": "Test book", "genre": "رواية", "budget": 1000, "status": "draft" } } }
```
**Required:** title, description, genre, budget (at least 1). A deadline, if sent, must be in the future.

**Errors:** 400 invalid or missing data · 401 not logged in · 403 wrong role or not the owner · 404 not found · 409 not allowed in the current status

**Front-end setup:** create `.env.local` in the root folder with `VITE_API_URL=http://localhost:5001/api`.

#### Admin (Member 4 - Raghad Murayh)
All routes need `Authorization: Bearer <token>` from an **admin** account.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin/users` | List users (`?role=`, `?status=`) |
| PATCH | `/admin/users/:id/status` | Activate or suspend a user |
| GET | `/admin/projects` | List all projects (`?status=`) |
| PATCH | `/admin/projects/:id/review` | Approve or reject a pending project |
| PATCH | `/admin/projects/:id/visibility` | Show or hide a project listing |

**Request bodies**
```json
{ "status": "suspended" }
{ "decision": "rejected", "rejectionReason": "Passage is missing" }
{ "visible": false }
```
**Errors:** 400 invalid value or missing rejection reason · 403 not an admin / cannot suspend an admin · 404 not found · 409 project is not pending

#### Auditions (Member 4 - Raghad Murayh)
All routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| POST | `/auditions` | Narrator | Submit an audition for an approved, visible project |
| GET | `/auditions/mine` | Narrator | List own auditions and their status |
| GET | `/auditions/received` | Author | List auditions for own projects |
| PATCH | `/auditions/:id/status` | Author (project owner) | Accept or reject. Accepting selects the narrator, sets the project to `in-progress` and rejects the other pending auditions |

**Example request: `POST /auditions`**
```json
{ "project": "<projectId>", "audioUrl": "/uploads/auditions/my-take.mp3", "note": "Happy to match the warm tone." }
```
**Response 201**
```json
{ "status": "success", "data": { "audition": { "_id": "...", "project": "...", "status": "pending" } } }
```
**`PATCH /auditions/:id/status` body:** `{ "status": "accepted" }` or `{ "status": "rejected" }`

**Errors:** 400 missing fields or invalid status · 403 not the project owner · 404 not found · 409 project not open, already auditioned, or already reviewed

#### Voice samples (Member 4 - Raghad Murayh)
All routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| POST | `/voice-samples` | Narrator | Add a sample to own profile |
| GET | `/voice-samples/mine` | Narrator | List own samples |
| GET | `/voice-samples/narrator/:narratorId` | Logged in | List a narrator's samples (authors listening before choosing) |
| DELETE | `/voice-samples/:id` | Narrator (owner) | Delete a sample (returns 204) |

**Example request: `POST /voice-samples`**
```json
{ "title": "Novel excerpt (MSA)", "audioUrl": "/uploads/samples/excerpt.mp3", "durationSeconds": 75, "primary": true }
```
**Errors:** 400 missing title or audioUrl · 403 not the owner · 404 not found

#### Deliveries (Member 4 - Raghad Murayh)
All routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| POST | `/deliveries/recordings` | Narrator (selected) | Upload or replace a chapter recording for an in-progress project |
| GET | `/deliveries/mine` | Narrator | List own deliveries |
| PATCH | `/deliveries/:id/submit` | Narrator (owner) | Submit the recordings to the author |
| GET | `/deliveries/received` | Author | List deliveries for own projects |
| PATCH | `/deliveries/:id/review` | Author (owner) | Complete, request changes, or decline. `completed` also completes the project |

**Example request: `POST /deliveries/recordings`**
```json
{ "project": "<projectId>", "chapter": 1, "audioUrl": "/uploads/recordings/ch1.mp3" }
```
**`PATCH /deliveries/:id/review` body**
```json
{ "status": "changes-requested", "authorComment": "Please re-record chapter 2 more slowly." }
```
**Errors:** 400 missing fields, invalid chapter or status, no recordings yet · 403 not the selected narrator / not the owner · 404 not found · 409 project not in progress or delivery not in the right status

#### Payments (Member 4 - Raghad Murayh)
All routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| POST | `/payments` | Author (project owner) | Create the payment for a project with a selected narrator. The 15% commission and narrator amount are calculated automatically |
| GET | `/payments/mine` | Author, Narrator | List own payments |
| GET | `/payments/:id` | Payment's author or narrator | View one payment |

**Example request: `POST /payments`**
```json
{ "project": "<projectId>", "amount": 2000 }
```
**Response 201** (shortened)
```json
{ "status": "success", "data": { "payment": { "amount": 2000, "commissionRate": 0.15, "commission": 300, "narratorAmount": 1700, "status": "pending" } } }
```
**Errors:** 400 invalid amount · 403 not the owner · 404 not found · 409 no selected narrator or payment already exists

#### Notifications (Member 4 - Raghad Murayh)
All routes need `Authorization: Bearer <token>`. Users only see their own notifications.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/notifications` | List own notifications |
| PATCH | `/notifications/:id/read` | Mark one as read |
| DELETE | `/notifications/:id` | Delete one (returns 204) |

**Errors:** 403 not your notification · 404 not found
