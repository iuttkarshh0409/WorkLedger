# WorkLedger

WorkLedger is a structured work history and performance intelligence platform that enables individuals and teams to assign work, review outcomes, track progress, and build a permanent record of contributions.

> Tasks are temporary. Contribution history is permanent.

---

## Core Philosophy & Signature Experiences

Unlike traditional task managers that focus solely on completing tasks, WorkLedger preserves the complete lifecycle of every assignment and derives insights from structured history:

- **Contributor DNA** — A long-term competency profile generated from historical reviews.
- **Ledger Timeline** — A chronological record of meaningful contributor activity that preserves organizational memory.
- **Growth Journey** — A visual representation of contributor evolution across assignments, milestones, and reviews.

---

## Tech Stack

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite 6
- **Routing:** React Router v6
- **Styling:** Tailwind CSS

### Backend (`server/`)
- **Runtime & Framework:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (`pg`, `node-pg-migrate`)

---

## Project Structure

```text
WorkLedger/
├── docs/                  # Architecture & product specifications (00_vision.md – 11_roadmap.md, ADRs)
├── public/                # Static public assets
├── server/                # Express + PostgreSQL API server
│   ├── migrations/        # Database schema migrations
│   ├── src/
│   │   ├── middleware/    # Request ID, auth context, error handling
│   │   ├── repositories/  # Data access layer
│   │   ├── routes/        # /api/v1/* route handlers
│   │   ├── services/      # Backend business logic
│   │   ├── app.ts         # Express app setup & CORS
│   │   ├── db.ts          # PostgreSQL pool (supports DATABASE_URL & Hyperdrive)
│   │   └── index.ts       # Local server entrypoint
│   └── package.json
├── src/                   # Frontend application
│   ├── app/               # App shell, router, providers, composition root
│   ├── domain/            # Pure domain models, types, and business rules
│   ├── features/          # Feature modules
│   ├── infrastructure/    # Repository implementations & API clients
│   ├── pages/             # Route-level page components
│   ├── services/          # Application services
│   ├── shared/            # Shared UI components, constants, and layouts
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility libraries
│   └── styles/            # Global styles
├── PROJECT_INDEX.md       # Master documentation index & reading order
├── package.json           # Frontend scripts & dependencies
├── tsconfig.json          # TypeScript configuration
├── vite.config.ts         # Vite configuration & path aliases
└── vercel.json            # SPA rewrite configuration for Vercel
```

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm
- PostgreSQL (if running the backend server locally)

### 1. Frontend Setup

Install dependencies from the project root:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Other available frontend scripts:

```bash
npm run build     # Type-check with tsc and build production bundle
npm run lint      # Run ESLint across the project
npm run preview   # Preview the production build locally
```

#### Frontend Environment Variables
- `VITE_API_URL` — Base URL for the backend API (optional; falls back to the configured default in `src/infrastructure/repositories/postgres/baseClient.ts`).

### 2. Backend Setup (`server/`)

Navigate to the `server` directory and install dependencies:

```bash
cd server
npm install
```

Configure environment variables in `server/.env`:
- `PORT` — Port for the Express server (defaults to `3001`)
- `DATABASE_URL` — PostgreSQL connection string
- `FRONTEND_URL` — Allowed origin for CORS

Run database migrations if needed, then start the development server:

```bash
npm run dev       # Start with tsx watch
```

Other available server scripts:

```bash
npm run build     # Compile TypeScript to server/dist
npm start         # Run compiled server (node dist/index.js)
```

---

## Application Routes

| Route | Description | Access |
| --- | --- | --- |
| `/dashboard` | Workspace overview | Authenticated |
| `/contributors` | Contributor directory | Authenticated |
| `/contributors/:id` | Individual contributor profile & DNA | Authenticated |
| `/milestones` | Milestone tracking | Authenticated |
| `/assignments` | Assignment management & lifecycle | Authenticated |
| `/reviews` | Assignment review queue | Owner, Reviewer |
| `/activity` | Ledger timeline | Authenticated |
| `/analytics` | Derived performance analytics | Authenticated |
| `/settings` | Workspace settings | Owner |
| `/demo-entry` | Demo entry point | Public |

---

## API Overview

The backend (`server/`) exposes REST endpoints under `/api/v1`:

- `GET /health` — Health check
- `/api/v1/workspaces`
- `/api/v1/contributors`
- `/api/v1/milestones`
- `/api/v1/assignments`
- `/api/v1/submissions`
- `/api/v1/reviews`
- `/api/v1/activities`

---

## Documentation

WorkLedger follows a documentation-first workflow. Before making architectural or feature changes, consult [PROJECT_INDEX.md](./PROJECT_INDEX.md) for the full reading order across `docs/` (`00_vision.md` through `11_roadmap.md`) and `docs/adr/`.
