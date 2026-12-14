# Ritesh Kumar — Personal Portfolio & Digital Resume Platform

A full-stack personal engineering portfolio, academic performance dashboard, project case-study showcase, and ATS-friendly dynamic PDF resume platform built for **Ritesh Kumar** (B.Tech CSE, Dumka Engineering College, Class of 2027).

Built with **React, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Node.js, Express, and PostgreSQL / Supabase** (with an automatic `node:sqlite` local development database fallback).

---

## Architecture Overview

- **Frontend (`client/`):** React + TypeScript + Vite SPA styled with a dark-first charcoal/black theme (`blue`, `violet`, and `cyan` accents) plus a persistent light/dark mode toggle. Code-split routes via `React.lazy` and `Suspense`, dynamic SEO/Open Graph meta tags, and an ATS print-friendly resume sheet (`/resume`).
- **Backend (`server/`):** Express + TypeScript REST API enforcing Zod request validation, rate limiting, `bcryptjs` password hashing, and `HttpOnly` JWT cookie authentication on all `/api/admin/*` routes.
- **Database (`server/src/db/`):** Supports PostgreSQL / Supabase via `DATABASE_URL` in production, and SQLite (`node:sqlite`) locally when `DATABASE_URL` is unset. Never fabricates missing academic marks, semester results, or dates—uses clearly labelled editable placeholders instead.
- **Storage & PDF (`server/src/services/`):** Pluggable file storage (`STORAGE_PROVIDER=supabase|local`) for academic marksheets, certificates, project screenshots, profile photo, and optional resume PDF override. Dynamic ATS-friendly PDF resume generated on demand via `pdfkit` (`/api/resume/pdf`).

---

## Folder Structure

```text
ritesh-portfolio/
├── client/                     # React + TypeScript frontend (Vercel)
│   ├── public/                 # robots.txt, favicon.svg
│   └── src/
│       ├── components/         # layout/, ui/, portfolio/
│       ├── context/            # ThemeContext (dark default), AuthContext
│       ├── lib/                # apiClient, placeholder helpers
│       ├── pages/
│       │   ├── public/         # Home, About, Academics, Experience, Projects, ProjectDetail, Certifications, Resume, Contact
│       │   └── admin/          # AdminLogin, AdminLayout, Dashboard/Profile, Academics, Projects, Experience/Skills/Certs, Documents, Messages
│       └── types/
├── server/                     # Node.js + Express + TypeScript backend
│   ├── src/
│   │   ├── config/             # env.ts
│   │   ├── db/                 # schema.sql, sqliteSchema.sql, client.ts, migrate.ts, seed.ts
│   │   ├── middleware/         # auth.ts, validate.ts, upload.ts, errorHandler.ts
│   │   ├── routes/             # auth, public, projects, academics, experience, documents, contact, resume, seo
│   │   └── services/           # storageService.ts, pdfService.ts
│   └── tests/                  # Vitest + Supertest integration tests
├── .env.example
├── package.json
└── README.md
```

---

## Local Setup

### 1. Install Dependencies

```bash
npm run install:all
```

*(On Windows PowerShell if script execution policy blocks `npm.ps1`, use `npm.cmd`.)*

### 2. Environment Variables

Copy `.env.example` to `.env`:

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Express API port | `5000` |
| `CLIENT_URL` | Allowed CORS origin(s) | `http://localhost:5173` |
| `SITE_URL` | Canonical site URL for `sitemap.xml` | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL / Supabase connection URI (empty = SQLite dev DB) | `""` |
| `JWT_SECRET` | Signing secret for admin JWT cookies (required in production) | Dev fallback |
| `ADMIN_EMAIL` | Seeded admin login email | `admin@riteshkumar.dev` |
| `ADMIN_PASSWORD` | Seeded admin login password | `ChangeMe123!` |
| `STORAGE_PROVIDER` | `local` (`./server/uploads`) or `supabase` | `local` |
| `SUPABASE_URL` | Supabase project URL | `""` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | `""` |
| `SUPABASE_STORAGE_BUCKET` | Public storage bucket name | `portfolio-documents` |
| `VITE_API_URL` | Backend API base URL for Vercel frontend | `""` (Vite proxy in dev) |

### 3. Migrate & Seed Database

```bash
npm run migrate
npm run seed
```

### 4. Run Development Servers

```bash
npm run dev
```

- **Public Website:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Admin Dashboard:** `http://localhost:5173/admin/login` (default seeded login: `admin@riteshkumar.dev` / `ChangeMe123!` — change via `.env` before deploying).

### 5. Run Tests & Production Builds

```bash
npm test
npm run build
```

---

## Database Setup (PostgreSQL / Supabase)

1. Create a Supabase project (or managed PostgreSQL database).
2. Set `DATABASE_URL` in your production environment.
3. Run `npm run migrate` and `npm run seed` (or execute `server/src/db/schema.sql` in the Supabase SQL Editor).
4. Create a public Supabase Storage bucket named `portfolio-documents`, and set `STORAGE_PROVIDER=supabase`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.

---

## Deployment Instructions

### Frontend on Vercel
1. Connect the repository to **Vercel** and set **Root Directory** to `client`.
2. Build Command: `npm run build` · Output Directory: `dist`.
3. Set Environment Variable `VITE_API_URL` to your deployed backend URL.
4. `client/vercel.json` is pre-configured for client-side SPA routing.

### Backend on Render / Railway / Fly.io
1. Deploy the `server/` directory as a Node.js web service.
2. Build Command: `npm install && npm run build`
3. Start Command: `npm run migrate && npm run seed && npm start`
4. Configure production environment variables (`NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `SITE_URL`, `STORAGE_PROVIDER=supabase`, Supabase credentials, and strong `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
