# DevTrack

**DevTrack** is a full-stack **Project Management & Issue Tracking Platform** built with the **MERN** stack (MongoDB, Express.js, React, Node.js) for small software development teams.

---

## 1. Project Overview

DevTrack centralizes project planning, task management, Kanban workflow tracking, and real-time analytics into a modern SaaS workspace. Every metric, progress bar, and chart is computed dynamically from MongoDB records via authenticated REST APIs.

---

## 2. Problem Statement

Small engineering teams often juggle spreadsheets, chat threads, and disconnected checklists to track sprints and deadlines. This leads to missed due dates, unclear ownership, and zero visibility into project completion.

---

## 3. Solution

DevTrack provides:
- A secure, multi-user workspace with **HttpOnly JWT cookie authentication**.
- **Project Management** with automatic task-driven progress calculation.
- **Task & Issue Tracking** with priorities, due dates, team member assignment, search, multi-criteria filtering, and sorting.
- A **Drag-and-Drop Kanban Board** backed by optimistic UI updates and MongoDB persistence.
- A **Real-Time Analytics Dashboard** powered by Recharts.

---

## 4. Features

- **Authentication & Security:** Registration, login, logout, persistent sessions via HttpOnly cookies, bcryptjs password hashing, `helmet`, CORS credentials, and `express-validator` input validation.
- **Dashboard:** Live summary cards (Total Projects, Total Tasks, Completed, In Progress, Pending, Overdue, Completion %), Recharts bar & donut charts, Recent Projects, and Recent Tasks.
- **Projects:** Create, view, edit, delete (with confirmation dialog), filter by status, search, and view detailed project pages with calculated progress bars.
- **Tasks:** Full CRUD, assign to team members, set priority (`Low`, `Medium`, `High`, `Critical`) and status (`To Do`, `In Progress`, `In Review`, `Completed`), search, filter by status/priority/project, sort by creation/due date, and clear filters.
- **Kanban Board:** 4-column drag-and-drop board (`@hello-pangea/dnd`) with instant backend persistence (`PATCH /api/tasks/:id/status`) and error rollback.
- **Profile:** Edit name, email, and change password with current-password verification.

---

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM, Tailwind CSS, Axios, Lucide React, Recharts, `@hello-pangea/dnd` |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cookie-parser`, `cors`, `morgan` |
| **Database** | MongoDB, Mongoose ODM |
| **Testing** | Jest, Supertest, `mongodb-memory-server`, Vitest, React Testing Library |

---

## 6. Application Architecture

```mermaid
flowchart LR
  User["Browser (React + Vite + Tailwind)"] -->|"Axios (withCredentials: true)"| API["Express REST API"]
  API -->|"Auth & Validation Middleware"| Controllers["Controllers"]
  Controllers -->|"Mongoose ODM"| DB[("MongoDB / Atlas")]
```

---

## 7. Folder Structure

```text
FriggaLabs/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable UI (common, layout, dashboard, projects, tasks)
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── pages/              # Login, Register, Dashboard, Projects, ProjectDetails, Tasks, KanbanBoard, Profile
│   │   ├── services/           # Axios instance & API service modules
│   │   ├── tests/              # Vitest component tests
│   │   └── utils/              # Date & badge formatters
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/                     # Express + Mongoose backend
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/                 # User, Project, Task
│   ├── routes/
│   ├── tests/                  # Jest + Supertest integration tests
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── CODE0_USAGE.md
│   └── TESTING.md
├── package.json                # Root workspace scripts (concurrently)
├── render.yaml                 # Render deployment blueprint
└── README.md
```

---

## 8. Database Schema Overview

- **User:** `name`, `email` (unique), `password` (bcrypt hashed, `select: false`), `createdAt`, `updatedAt`.
- **Project:** `name`, `description`, `status` (`Planning`, `Active`, `Completed`, `On Hold`), `startDate`, `deadline`, `owner` (ref `User`), `createdAt`, `updatedAt`. Progress is dynamically calculated from associated `Task` records.
- **Task:** `title`, `description`, `project` (ref `Project`), `assignedTo` (ref `User`), `priority` (`Low`, `Medium`, `High`, `Critical`), `status` (`To Do`, `In Progress`, `In Review`, `Completed`), `dueDate`, `createdBy` (ref `User`), `createdAt`, `updatedAt`.

---

## 9. API Endpoint Documentation

See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for full request/response schemas.

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Projects:** `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`
- **Tasks:** `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `DELETE /api/tasks/:id`
- **Dashboard:** `GET /api/dashboard/stats`
- **Users:** `GET /api/users`, `GET /api/users/profile`, `PUT /api/users/profile`

---

## 10. Prerequisites

- **Node.js** v18+ (tested on v22.14.0)
- **npm** v9+
- **MongoDB** (MongoDB Atlas URI or local MongoDB Community Server)
- **Git**

---

## 11. Installation Instructions (Windows PowerShell)

```powershell
# 1. Install root, server, and client dependencies in one command
npm run install:all
```

---

## 12. Environment Variable Configuration

Create `server/.env` from `server/.env.example`:

```powershell
Copy-Item server\.env.example server\.env
```

Update `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/devtrack?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_random_string_at_least_32_characters
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

*(Optional)* For production frontend builds pointing to a separate backend domain, create `client/.env` from `client/.env.example` and set `VITE_API_URL`. In local development, Vite automatically proxies `/api` to `http://localhost:5000`.

---

## 13. MongoDB Configuration

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) (or run local `mongod`).
2. Create a database user with read/write permissions.
3. Add your IP address (or `0.0.0.0/0` for development) to Atlas Network Access.
4. Copy the connection string into `server/.env` as `MONGO_URI`.

---

## 14. How to Run the Application (One Command)

From the root directory:

```powershell
npm run dev
```

This starts both:
- **Backend API:** `http://localhost:5000`
- **Frontend App:** `http://localhost:5173`

Or run them in separate terminals:
```powershell
npm run server
npm run client
```

---

## 15. How to Run Tests

```powershell
# Run all backend (Jest + Supertest) and frontend (Vitest) tests
npm test
```

See [docs/TESTING.md](docs/TESTING.md) for detailed test coverage.

---

## 16. Production Build

```powershell
npm run build
```

---

## 17. Screenshots

_[Capture and add screenshots of Dashboard, Projects, Tasks, Kanban Board, and Login after running the app with your MongoDB database.]_

---

## 18. Demonstration Video

_[Add link to your walkthrough video once recorded.]_

---

## 19. Code0 AI Development Experience

See [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md) for the structured Code0 (`frigga.code0`) activity log.

---

## 20. Known Limitations

- Task assignment lists all registered users in the workspace; role-based organization/team spaces are not yet implemented.
- Live MongoDB Atlas credentials are not included in the repository; `server/.env` must be configured before running the live server.

---

## 21. Future Improvements

- Team workspaces and role-based access control (Admin / Member / Viewer).
- Task comments, file attachments, and activity audit logs.
- Email notifications for approaching deadlines and task assignments.
