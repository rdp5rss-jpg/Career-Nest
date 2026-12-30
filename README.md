# Career Nest — Full-Stack Student Career & Placement Platform

Career Nest is a student career launchpad and campus placement suite built around five stages, with a personalized Career Twin dashboard that brings planning, practice, and placement progress together:

1. **Discover** — AI Career Twin guidance and Career Discovery Quiz with weighted track scoring and 6-week roadmaps.
2. **Learn** — Skill Gap Analyzer with role readiness, resume skill detection, and free study resources.
3. **Build** — Student Projects Showcase with peer upvotes, bookmarks, submissions, and admin moderation.
4. **Prepare** — AI Mock Interviews with timed practice and answer feedback, ATS Resume Analyzer (digital PDF extraction, JD comparison, Gemini AI audit & bullet rewrites), 5 ATS templates, and Placement Preparation studio.
5. **Apply** — Verified internships & fresher jobs with batch/CGPA filtering, eligibility checks, saved roles, and a Placement Tracker.

It includes both a **Student Website** and a role-protected **Admin Dashboard** (`/admin`) inside a single React + TypeScript + Vite application backed by Vercel-compatible Node.js Serverless Functions and MongoDB Atlas.
The Admin Dashboard includes a live log viewer for Vercel runtime output and sanitized authenticated API activity.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide React
- **Backend:** Node.js, TypeScript, Vercel Serverless Functions (`api/`), dev-time Vite API middleware (`lib/viteDevApi.ts`)
- **Database:** MongoDB Atlas + Mongoose ODM (`models/`)
- **Authentication:** JWT (`jsonwebtoken`), password hashing (`bcryptjs`), HTTP-only cookies (`careernest_session`), Role-Based Access Control (`student` / `admin`), auth rate limiting
- **AI:** Google Gemini API (`@google/genai`, `gemini-2.5-flash`) with deterministic heuristic fallbacks

---

## Project Structure

```text
api/
  health.ts                  # GET /api/health
  contact.ts                 # POST /api/contact
  announcements.ts           # GET /api/announcements
  jobs.ts                    # GET /api/jobs, GET/POST /api/jobs/:id
  projects.ts                # GET/POST /api/projects, GET/PATCH/DELETE /api/projects/:id
  applications.ts            # GET/POST /api/applications, GET/DELETE /api/applications/:id
  auth/[action].ts           # register, login, logout, me, change-password
  students/[action].ts       # profile, skills, interview-prep, quiz, resumes
  ai/[action].ts             # extract-pdf, ats-analyze, interview-feedback, career-recommendation
  admin/[resource].ts        # dashboard, students, jobs, projects, applications, announcements, contacts, seed
lib/
  auth.ts                    # bcrypt, JWT signing/verification, HTTP-only cookies
  gemini.ts                  # Gemini AI client, digital PDF zlib parser, heuristic fallbacks
  mongodb.ts                 # Cached serverless Mongoose connection
  rateLimit.ts               # Sliding-window IP rate limiter
  response.ts                # Standardized JSON API responses & body/query parsing
  seed.ts                    # Idempotent initial jobs, projects, announcements & admin seed
  serializers.ts             # Safe DTO serializers (never exposes passwordHash)
  validation.ts              # Input & URL sanitization
  viteDevApi.ts              # Local Vite middleware routing /api/* to api/ handlers
middleware/
  authenticate.ts            # JWT cookie/header verification & active account check
  authorizeAdmin.ts          # Admin role enforcement
models/
  User.ts, Job.ts, Project.ts, Application.ts, Resume.ts, Contact.ts, Announcement.ts, QuizResult.ts
scripts/
  seed.ts                    # CLI database & initial admin seed (`npm run seed`)
  seed-demo.ts               # Demo catalog seed without creating an admin (`npm run seed:demo`)
src/
  services/api.ts            # Centralized frontend API client
  pages/AdminDashboardPage.tsx
  pages/AuthPage.tsx
  pages/HomePage.tsx
  pages/JobsPage.tsx
  pages/ProjectsPage.tsx
  pages/TemplatesPage.tsx
  pages/ToolsPage.tsx
  pages/AboutPage.tsx
vercel.json                  # Vercel SPA & API rewrites + Node runtime config
```

---

## Environment Configuration

Copy `.env.example` to `.env` (never commit `.env` to Git):

```bash
cp .env.example .env
```

Required variables:

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://...`); the `<username>` and `<password>` placeholders are filled from the variables below |
| `MONGODB_USERNAME` | MongoDB Atlas database username |
| `MONGODB_PASSWORD` | MongoDB Atlas database password |
| `JWT_SECRET` | Random secret key (32+ characters) for signing JWT session cookies |
| `GEMINI_API_KEY` | Google Gemini API key (server-side only; optional—falls back to local heuristics if omitted) |
| `APP_URL` | Application URL (`http://localhost:3000` locally) |
| `NODE_ENV` | `development` locally, `production` on Vercel |
| `ADMIN_NAME` | Initial admin display name (used by `npm run seed`) |
| `ADMIN_EMAIL` | Initial admin email (used by `npm run seed`) |
| `ADMIN_PASSWORD` | Initial admin password (8+ chars, used by `npm run seed`) |
| `VERCEL_ACCESS_TOKEN` | Optional server-side Vercel API token for the live runtime log viewer |
| `VERCEL_PROJECT_ID` / `VERCEL_DEPLOYMENT_ID` | Vercel system variables used to scope runtime logs (automatically available when enabled) |
| `VERCEL_TEAM_ID` | Optional Vercel team ID when the project belongs to a team |

---

## MongoDB Atlas Setup

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow your development IP (and `0.0.0.0/0` for Vercel serverless functions).
4. Copy the Atlas connection string into `MONGODB_URI` in `.env` and set `MONGODB_USERNAME` and `MONGODB_PASSWORD`. The username and password are URL-encoded when substituted into the URI.
5. Mongoose creates and uses the collections associated with the models in `models/` as data is written.

## Admin Live Logs

- **Vercel runtime** streams real runtime logs for the current deployment. Create a Vercel access token with the minimum permissions needed to read the project's logs, add it as `VERCEL_ACCESS_TOKEN` in Vercel Project Settings → Environment Variables, enable Vercel system environment variables, and redeploy. The token is only used by the server; it is never sent to the browser.
- **App activity** records authenticated API method, normalized route, HTTP status, duration, and account role. It does not record request bodies, query values, or credentials, and entries expire after seven days. MongoDB must be connected to store and view these entries.
- Students see only their own sanitized API activity near the top of the student dashboard; Vercel runtime logs remain restricted to admins.
- For local Vercel log viewing, set `VERCEL_ACCESS_TOKEN`, `VERCEL_PROJECT_ID`, and `VERCEL_DEPLOYMENT_ID` in the local `.env`. Never commit these values.

---

## Local Development & Seeding

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Seed initial jobs, projects, announcements, and admin account:**
   ```bash
   npm run seed
   ```
   To seed catalog data without creating an admin account, use `npm run seed:demo`.
3. **Start the local full-stack dev server** (runs Vite frontend + `/api/*` Vercel handlers on `http://localhost:3000`):
   ```bash
   npm run dev
   ```
4. **Typecheck & production build check:**
   ```bash
   npm run lint
   npm run build
   ```

---

## API Reference

- **Health & Public:**
  - `GET /api/health` — Database, Gemini AI, and runtime status
  - `GET /api/announcements` — Published campus announcements
  - `POST /api/contact` — Submit contact / placement cell enquiry
- **Authentication:**
  - `POST /api/auth/register` — Student registration (always assigns `role: 'student'`)
  - `POST /api/auth/login` — Student or Admin sign-in (sets HTTP-only cookie)
  - `POST /api/auth/logout` — Clears session cookie
  - `GET /api/auth/me` — Restores current authenticated user
  - `PUT /api/auth/change-password` — Update authenticated user's password
- **Student Resources (Authenticated):**
  - `GET/PUT /api/students/profile` — Profile & CGPA/backlogs sync
  - `PUT /api/students/skills` — Save Skill Intelligence checklist
  - `PUT /api/students/interview-prep` — Save interview scratchpad notes
  - `GET/POST /api/students/quiz` — Save & retrieve Career Discovery quiz history
  - `GET /api/students/resumes` — Saved ATS resume audit history
- **Jobs, Projects & Applications:**
  - `GET /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs/:id` (bookmark toggle)
  - `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id` (edit/delete own, upvote, bookmark)
  - `GET/POST /api/applications`, `GET/DELETE /api/applications/:id` (blocks expired/duplicate applications)
- **AI Endpoints (Server-side Gemini + Heuristic Fallback):**
  - `POST /api/ai/extract-pdf` — Extract digital PDF text & detect scanned PDFs
  - `POST /api/ai/ats-analyze` — ATS score, JD match, strengths/weaknesses, bullet rewrites
  - `POST /api/ai/interview-feedback` — Evaluate interview notes against key signals
  - `POST /api/ai/career-recommendation` — Tailored placement guidance
- **Admin Endpoints (`role === 'admin'` required):**
  - `GET /api/admin/dashboard`
  - `GET/PATCH /api/admin/students`
  - `GET/POST/PATCH/DELETE /api/admin/jobs`
  - `GET/PATCH/DELETE /api/admin/projects`
  - `GET/PATCH /api/admin/applications`
  - `GET/POST/PATCH/DELETE /api/admin/announcements`
  - `GET/PATCH/DELETE /api/admin/contacts`
  - `POST /api/admin/seed`

---

## Future Vercel Deployment Instructions

When you are ready to deploy:

1. Push your repository to GitHub.
2. Import the repository in **Vercel** (`Framework Preset: Vite`).
3. Configure the environment variables (`MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `APP_URL`, `NODE_ENV=production`) in Vercel Project Settings.
4. Deploy — `vercel.json` automatically maps `/api/*` serverless functions and SPA fallback routing.
5. Run `npm run seed` once against your Atlas URI (or call `POST /api/admin/seed` after creating your admin user) to populate initial jobs, projects, and announcements.
