# DevTrack Testing Guide

## 1. Automated Backend Tests (Jest + Supertest + MongoDB Memory Server)

Backend integration tests run against an isolated in-memory MongoDB instance (`mongodb-memory-server`), requiring no external database credentials.

Run from the root directory or `server/`:
```powershell
npm --prefix server test
```

### Covered Scenarios
- **Authentication (`server/tests/auth.test.js`)**
  - User registration with HttpOnly cookie issuance and password omission
  - Duplicate email rejection
  - Input validation errors
  - Login & `/api/auth/me` session verification
  - Invalid credentials (`401`)
  - Unauthenticated access blocking (`401`)
  - Expired/invalid JWT token handling (`401`)
  - Logout cookie clearing
- **Projects (`server/tests/project.test.js`)**
  - Full CRUD lifecycle (Create, List, Get by ID, Update, Delete)
  - Cross-user authorization enforcement (`403 Forbidden`)
  - Invalid MongoDB ObjectId (`400`) and date validation (`deadline < startDate`)
- **Tasks (`server/tests/task.test.js`)**
  - Full CRUD lifecycle
  - Search & priority filtering
  - `PATCH /api/tasks/:id/status` Kanban status updates
  - Dynamic project progress recalculation
  - Cross-user authorization enforcement (`403 Forbidden`)
  - Invalid task IDs and invalid status enums (`400`)
- **Dashboard (`server/tests/dashboard.test.js`)**
  - Accurate aggregation of total projects, total tasks, completed, in-progress, pending, overdue tasks, completion percentage, and status/priority distributions.

---

## 2. Automated Frontend Tests (Vitest + React Testing Library)

Run from the root directory or `client/`:
```powershell
npm --prefix client test
```

Run both backend and frontend test suites together:
```powershell
npm test
```

---

## 3. Manual End-to-End Verification Checklist

1. **Auth Flow:** Register a new user -> verify redirect to Dashboard -> refresh page (F5) -> verify session persists -> Logout -> verify redirect to Login.
2. **Project Management:** Create a project -> verify it appears on Projects page -> edit project details -> open Project Details -> verify progress bar starts at 0%.
3. **Task Management:** Create tasks inside a project -> test search, status filter, priority filter, project filter, sorting, and Clear Filters -> edit and delete a task.
4. **Kanban Board:** Drag a task card from `To Do` to `In Progress` -> refresh page -> verify status persisted in MongoDB -> drag to `Completed` -> verify project progress updates on Dashboard.
5. **Profile:** Update user name -> change password -> log out and log back in with the new password.
