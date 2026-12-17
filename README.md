<div align="center">

# DevTrack

**Modern Full-Stack Project Management & Issue Tracking Platform**

[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

A production-structured **MERN** SaaS application built for small software engineering teams to plan projects, track issues, collaborate via a drag-and-drop Kanban board, and monitor real-time sprint analytics.

[Features](#-key-features) • [Architecture](#-system-architecture) • [Quick Start (Docker)](#-quick-start-docker) • [Local Setup](#-local-development-setup) • [API Docs](docs/API_DOCUMENTATION.md) • [Testing](#-testing)

</div>

---

## Overview & Problem Statement

Small engineering teams often juggle spreadsheets, chat threads, and disconnected checklists to track sprints and deadlines. **DevTrack** solves this by unifying project planning, task ownership, Kanban workflow management, and live database-driven analytics into a single, secure web application.

### Engineering Highlights

- **Security-First Auth:** JWT authentication stored in **HttpOnly cookies** (`SameSite` + `Secure` in production) with `bcryptjs` password hashing, `helmet` security headers, strict CORS credentials, and `express-validator` request sanitization.
- **Zero-Stale Computed Progress:** Project completion percentages are dynamically aggregated from actual `Task` documents in MongoDB rather than stored as manually synced fields.
- **Optimistic Kanban Drag-and-Drop:** Moving cards across columns (`@hello-pangea/dnd`) updates the UI immediately while persisting via `PATCH /api/tasks/:id/status`, with automatic state rollback and toast feedback on failure.
- **Clean Layered Backend:** Strict separation of concerns across `routes/`, `controllers/`, `validators/`, `middleware/`, `models/`, and `utils/`, backed by **Jest + Supertest + MongoDB Memory Server** integration tests.
- **One-Command Local & Containerized Runs:** Ready to run via `docker compose up -d --build` (MongoDB + Express + Vite) or `npm run dev`.

---

## Key Features

| Module | Capabilities |
| :--- | :--- |
| **Authentication** | Register, Login, Logout, persistent sessions across refreshes, expired/invalid token handling, protected routes |
| **Analytics Dashboard** | Live MongoDB stats (Total Projects, Total Tasks, Completed, In Progress, Pending, Overdue, Completion %), Recharts Bar & Donut charts, Recent Projects & Tasks |
| **Project Management** | Create, edit, delete (with confirmation dialog), status filters (`Planning`, `Active`, `Completed`, `On Hold`), search, Project Details view with live progress bar |
| **Task Management** | Full CRUD, team member assignment, priorities (`Low`, `Medium`, `High`, `Critical`), statuses (`To Do`, `In Progress`, `In Review`, `Completed`), search, multi-filter, sorting, clear filters |
| **Kanban Board** | 4-column drag-and-drop workflow, project filter, quick-add per column, instant MongoDB persistence |
| **User Profile** | View/edit name & email, change password with current-password verification (password hashes never exposed) |

---

## System Architecture

```mermaid
flowchart LR
  User["Browser (React 18 + Vite + Tailwind)"] -->|"Axios (withCredentials: true)"| Proxy["Vite /api Proxy"]
  Proxy -->|"REST + HttpOnly Cookie JWT"| API["Express.js API"]
  API -->|"Auth & Validation Middleware"| Controllers["Controllers"]
  Controllers -->|"Mongoose ODM"| DB[("MongoDB 7")]
```

---

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM v6, Tailwind CSS, Axios, Lucide React, Recharts, `@hello-pangea/dnd`
- **Backend:** Node.js, Express.js, Mongoose ODM, `jsonwebtoken`, `bcryptjs`, `express-validator`, `helmet`, `cookie-parser`, `cors`, `morgan`
- **Database:** MongoDB (Docker `mongo:7` locally or MongoDB Atlas in production)
- **Testing:** Jest, Supertest, `mongodb-memory-server`, Vitest, React Testing Library
- **DevOps / Deployment:** Docker & Docker Compose, Vercel (`client/vercel.json`), Render (`render.yaml`)

---

## Quick Start (Docker — Recommended)

Run **MongoDB + Express Backend + React Frontend** with a single command (requires Docker Desktop):

```powershell
docker compose up -d --build
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health
- **MongoDB:** `localhost:27017`

To stop containers:
```powershell
docker compose down
```

---

## Local Development Setup (Windows PowerShell)

1. **Install all dependencies (root, server, client):**
   ```powershell
   npm run install:all
   ```

2. **Configure environment variables:**
   ```powershell
   Copy-Item server\.env.example server\.env
   ```
   Update `server/.env` with your MongoDB URI (MongoDB Atlas or local `mongodb://127.0.0.1:27017/devtrack`) and a strong `JWT_SECRET`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/devtrack
   JWT_SECRET=replace_with_a_strong_random_secret_key_at_least_32_chars
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

3. **Start both servers concurrently:**
   ```powershell
   npm run dev
   ```

---

## Testing

Backend tests run against an isolated in-memory MongoDB (`mongodb-memory-server`) and require no external database:

```powershell
# Run all backend (15 tests) and frontend (2 tests) suites
npm test

# Or run individually
npm --prefix server test
npm --prefix client test

# Production frontend build
npm run build
```

See [docs/TESTING.md](docs/TESTING.md) for the complete test matrix.

---

## Project Structure

```text
FriggaLabs/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # common, layout, dashboard, projects, tasks
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── pages/              # Login, Register, Dashboard, Projects, ProjectDetails, Tasks, KanbanBoard, Profile
│   │   ├── services/           # Centralized Axios instance & API modules
│   │   ├── tests/              # Vitest component tests
│   │   └── utils/              # Formatters & constants
│   ├── Dockerfile
│   ├── vercel.json
│   └── package.json
├── server/                     # Express + Mongoose REST API
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/                 # User, Project, Task
│   ├── routes/
│   ├── tests/                  # Jest + Supertest integration tests
│   ├── utils/
│   ├── validators/
│   ├── Dockerfile
│   ├── app.js
│   ├── server.js
│   └── package.json
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── CODE0_USAGE.md
│   ├── TESTING.md
│   └── screenshots/            # Application screenshots
├── docker-compose.yml
├── render.yaml
└── package.json
```

---

## API Reference

Full endpoint documentation with request/response payloads is available in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Projects:** `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`
- **Tasks:** `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `DELETE /api/tasks/:id`
- **Dashboard:** `GET /api/dashboard/stats`
- **Users:** `GET /api/users`, `GET /api/users/profile`, `PUT /api/users/profile`

---

## Screenshots

> Add your captured screenshots to `docs/screenshots/` using the filenames below (`dashboard.png`, `projects.png`, `tasks.png`, `kanban.png`) so they render automatically on GitHub.

| Dashboard | Projects |
| :---: | :---: |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Projects](docs/screenshots/projects.png) |

| Tasks | Kanban Board |
| :---: | :---: |
| ![Tasks](docs/screenshots/tasks.png) | ![Kanban Board](docs/screenshots/kanban.png) |

---

## Code0 AI Development Experience

Structured documentation of real Code0 (`frigga.code0`) VS Code Extension usage is maintained in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md).

---

## Known Limitations & Future Improvements

- **Current Limitations:** Workspace user listing for task assignment is global across registered users rather than scoped to organization teams.
- **Planned Enhancements:** Role-based team workspaces (Admin / Member / Viewer), task comments & file attachments, and email deadline reminders.
