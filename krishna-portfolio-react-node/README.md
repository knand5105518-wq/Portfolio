# Krishna Nand Vishwakarma — Portfolio + Admin Dashboard

A MERN workspace with three parts:

| Folder      | What it is                    | Stack                                   | Dev port |
| ----------- | ----------------------------- | --------------------------------------- | -------- |
| `backend/`  | REST API + admin backend      | Node.js, Express 5, MongoDB, Mongoose   | 5000     |
| `admin/`    | Admin dashboard               | React 19, Vite, React Router, Lucide    | 5174     |
| `frontend/` | Public portfolio site         | React 19, Vite                          | 5173     |

---

## Quick start

### 1. Database

Set `MONGODB_URI` in `backend/.env` — either a local `mongod` or a MongoDB Atlas
connection string. If you have neither, skip to the in-memory option below.

```bash
cd backend
cp .env.example .env       # then edit MONGODB_URI and JWT_SECRET
npm install
npm run seed               # creates the admin account and starter content
npm run dev                # http://localhost:5000
```

**No MongoDB installed?** Run the API against a throwaway in-memory database:

```bash
cd backend
npm run dev:memory
```

It downloads a MongoDB binary on first run, seeds itself automatically, and
discards all data when the process exits. Use it to try the dashboard; use a
real `MONGODB_URI` for anything you want to keep.

### 2. Admin dashboard

```bash
cd admin
npm install
npm run dev                # http://localhost:5174
```

Sign in with the seeded credentials:

```
email:    knand5105518@gmail.com
password: Admin@12345
```

Change both in `backend/.env` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`) before
first seeding, or change the password from **Settings** once you are in.

### 3. Public portfolio

```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```

The public site is fully API-driven — it holds no hardcoded content. On load it
fetches `/api/profile`, `/api/experience`, `/api/projects`, `/api/skills` and
`/api/resume` in parallel, so **anything changed in the Admin Dashboard shows up
on the portfolio after a refresh**: profile fields, uploaded photo, experience,
projects (including images), skills and the resume.

Vite proxies both `/api` and `/uploads` to the backend, so uploaded files load
without any CORS setup. The backend must be running or the site shows an error
state with a retry button.

Its contact form posts to `POST /api/contact`; those messages show up in the
dashboard inbox.

Two things stay in the frontend because no API or admin screen exists for them:
the **Education** block and the section headings. Both live in
`frontend/src/data.js`, which also holds the bundled photo and resume used only
as a fallback until the admin uploads their own.

---

## Admin dashboard

**Login** — `/login`, email + password, client-side validation, JWT issued by the
API and stored in `localStorage`. Any `401` from any request drops the session and
returns to the login screen. Login is rate limited to 10 attempts per IP per 10
minutes.

**Dashboard** — total projects, total skills, total experience (computed from the
recorded date ranges), unread messages, recent projects, recent messages, skills
per category and current resume.

**Profile** — name, photo (upload / replace / remove), role, about, location,
email, phone, LinkedIn, GitHub.

**Experience** — full CRUD with company, position, start/end date, description,
technologies and a current/previous toggle. Marking a role "current" clears its
end date; a previous role must have one. Seeded with **Datasoft Technology —
Software Developer — BMS** and **Elevate Labs — Web Development Intern**.

**Projects** — full CRUD with name, description, technologies, image upload,
GitHub URL, live URL and a featured flag (toggled straight from the card).
Deleting a project also deletes its uploaded image.

**Skills** — add, edit and delete skills with a proficiency level, grouped into
Frontend, Backend, Database, Programming and Tools. A name may not repeat inside
the same category.

**Messages** — contact-form submissions with name, email, message, date and
read/unread state. Search, filter, paginate, mark one or all read, reply by email,
delete. The sidebar badge tracks unread count.

**Resume** — view inline, upload, replace and delete a PDF. Replacing removes the
previous file from storage.

**Settings** — change password (requires the current one, re-issues the token so
the session survives), edit the admin name and login email, and log out.

---

## API

Base URL `http://localhost:5000/api`. 🔒 = requires `Authorization: Bearer <token>`.

| Method | Route                    | Description                        |
| ------ | ------------------------ | ---------------------------------- |
| GET    | `/health`                | Liveness + uptime                  |
| POST   | `/auth/login`            | Sign in, returns JWT               |
| GET    | `/auth/me`               | 🔒 Current admin                    |
| PATCH  | `/auth/account`          | 🔒 Update name / login email        |
| PATCH  | `/auth/password`         | 🔒 Change password                  |
| GET    | `/dashboard/stats`       | 🔒 Totals + recent activity         |
| GET    | `/profile`               | Public profile                     |
| PUT    | `/profile`               | 🔒 Update profile                   |
| POST   | `/profile/photo`         | 🔒 Upload photo (multipart)         |
| DELETE | `/profile/photo`         | 🔒 Remove photo                     |
| GET    | `/experience`            | List experience                    |
| POST   | `/experience`            | 🔒 Create                           |
| PUT    | `/experience/:id`        | 🔒 Update                           |
| DELETE | `/experience/:id`        | 🔒 Delete                           |
| GET    | `/projects`              | List projects                      |
| POST   | `/projects`              | 🔒 Create                           |
| PUT    | `/projects/:id`          | 🔒 Update                           |
| POST   | `/projects/:id/image`    | 🔒 Upload image (multipart)         |
| DELETE | `/projects/:id`          | 🔒 Delete (also removes the image)  |
| GET    | `/skills`                | List + grouped by category         |
| POST   | `/skills`                | 🔒 Create                           |
| PUT    | `/skills/:id`            | 🔒 Update                           |
| DELETE | `/skills/:id`            | 🔒 Delete                           |
| POST   | `/messages`              | Public: contact form               |
| GET    | `/messages`              | 🔒 List (`filter`, `search`, `page`) |
| PATCH  | `/messages/:id/read`     | 🔒 Mark read / unread               |
| PATCH  | `/messages/read-all`     | 🔒 Mark everything read             |
| DELETE | `/messages/:id`          | 🔒 Delete                           |
| GET    | `/resume`                | Current resume metadata            |
| GET    | `/resume/download`       | Download the PDF                   |
| POST   | `/resume`                | 🔒 Upload / replace (multipart)     |
| DELETE | `/resume`                | 🔒 Delete                           |

`POST /api/contact` is an alias of `POST /api/messages` so the existing public
contact form keeps working.

Every response follows the same shape:

```json
{ "success": true,  "message": "…", "data": { } }
{ "success": false, "message": "…", "details": [{ "field": "email", "message": "…" }] }
```

---

## Security

- **bcrypt** (cost 12) hashes passwords; the hash is `select: false` so it never
  leaves the database by accident.
- **JWT** signed with `JWT_SECRET`, 7-day expiry. Every protected request
  re-loads the admin, so a deleted account cannot keep using a live token.
  `NODE_ENV=production` refuses to boot without a real secret.
- **Protected routes** — all write endpoints and the whole dashboard sit behind
  `requireAuth`; the React router guards the UI as well.
- **Validation** on both sides: `express-validator` plus Mongoose schema rules on
  the server, and inline field validation in every form.
- **Rate limiting** on login (10 / 10 min) and the public contact form (5 / 15 min).
- **Uploads** are type-checked (images or PDF only), size-capped, and stored under
  random filenames — the client-supplied name never touches the filesystem.
- **CORS** allowlist from `CORS_ORIGIN`, 1 MB JSON body cap, `nosniff` /
  `DENY` / `no-referrer` headers, and an error handler that hides stack traces in
  production.

Login failures return the same message for an unknown email and a wrong
password, so the endpoint cannot be used to discover which accounts exist.

> The token is kept in `localStorage`, which is the usual trade-off for a SPA
> admin: convenient across reloads, but readable by any script on the page. If you
> would rather not accept that, switch `authController` to set an `httpOnly`
> cookie — `requireAuth` already reads `req.cookies.token` as a fallback.

---

## Project structure

```
backend/
  server.js                    Boot: connect to MongoDB, then listen
  src/
    app.js                     Express app: CORS, headers, routes, static, errors
    config/       env.js  db.js
    models/       Admin  Profile  Experience  Project  Skill  Message  Resume
    middleware/   auth  validate  upload  rateLimit  errorHandler
    controllers/  auth  profile  experience  project  skill  message  resume
                  dashboard  crudFactory
    routes/       one router per resource + index.js
    scripts/      seed-cli.js  dev-memory.js
    seed.js                    Idempotent starter data
  uploads/                     images/ and resume/ (created on first upload)

admin/
  vite.config.js               React plugin, /api + /uploads proxy, base "/admin/"
  src/
    main.jsx  App.jsx          Entry and route table
    lib/          api.js  format.js
    context/      AuthContext  ToastContext
    components/
      ProtectedRoute.jsx
      layout/     DashboardLayout  Sidebar  Navbar  navItems
      ui/         Button  Card  StatCard  Field  TagInput  Modal
                  States  PageHeader  FileDrop
    pages/        Login  Dashboard  Profile  Experience  Projects
                  Skills  Messages  Resume  Settings  NotFound
    styles/       global.css   (all design tokens live at the top)

frontend/                      The public portfolio (API-driven)
  vite.config.js               React plugin, /api + /uploads proxy
  src/
    App.jsx                    Fetches once, passes data down, loading/error
    data.js                    Site config only: nav, education, fallbacks
    lib/          api.js  present.js
    hooks/        usePortfolio  useReveal  useActiveSection  useTheme
    components/   Header  Hero  About  Experience  Projects  Skills
                  Education  Contact  Footer  PageState
```

---

## Production build

```bash
cd admin    && npm run build
cd ../frontend && npm run build
cd ../backend  && NODE_ENV=production npm start
```

The API then serves everything from one process:

- `/` → public portfolio (`frontend/dist`)
- `/admin` → dashboard (`admin/dist`)
- `/api` → REST API
- `/uploads` → uploaded images and resumes

## UI

Premium dark SaaS theme: near-black `#08090a` background with charcoal panels, a
lime-green `#c7f841` accent, Lucide icons, Space Grotesk headings and Inter body
text. Every colour is a CSS custom property at the top of
`admin/src/styles/global.css` — change `--accent` to re-skin the whole dashboard.
The layout is responsive down to phone width (the sidebar becomes a drawer), and
all animations respect `prefers-reduced-motion`.
