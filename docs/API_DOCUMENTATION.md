# DevTrack REST API Documentation

Base URL (Local): `http://localhost:5000/api`

All private endpoints require a valid JWT stored in the `token` **HttpOnly cookie** (set automatically on login/register) or an `Authorization: Bearer <token>` header.

---

## Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Optional status message",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [{ "field": "email", "message": "Please provide a valid email address" }]
}
```

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and set HttpOnly JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user and set HttpOnly JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user |

### `POST /api/auth/register`
Body:
```json
{
  "name": "Alex Rivera",
  "email": "alex@devtrack.io",
  "password": "password123"
}
```

### `POST /api/auth/login`
Body:
```json
{
  "email": "alex@devtrack.io",
  "password": "password123"
}
```

---

## 2. Users (`/api/users`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Private | List registered users (`_id`, `name`, `email`) for task assignment |
| `GET` | `/api/users/profile` | Private | Get current user's profile |
| `PUT` | `/api/users/profile` | Private | Update name, email, and/or password |

### `PUT /api/users/profile`
Body:
```json
{
  "name": "Alex Rivera",
  "email": "alex@devtrack.io",
  "currentPassword": "password123",
  "newPassword": "newpassword456"
}
```
*(Password fields are optional; `currentPassword` is required only when `newPassword` is provided.)*

---

## 3. Projects (`/api/projects`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/projects` | Private | Create a new project |
| `GET` | `/api/projects` | Private | List user's projects (supports `search`, `status`, `page`, `limit`) |
| `GET` | `/api/projects/:id` | Private | Get project details, calculated progress, and associated tasks |
| `PUT` | `/api/projects/:id` | Private | Update project details |
| `DELETE` | `/api/projects/:id` | Private | Delete project and all associated tasks |

### `POST /api/projects`
Body:
```json
{
  "name": "Customer Portal v2",
  "description": "Rebuild customer dashboard and billing flow",
  "status": "Active",
  "startDate": "2026-01-10",
  "deadline": "2026-03-15"
}
```
Valid `status`: `Planning`, `Active`, `Completed`, `On Hold`.

---

## 4. Tasks (`/api/tasks`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/tasks` | Private | Create a task under an owned project |
| `GET` | `/api/tasks` | Private | List tasks (`search`, `status`, `priority`, `project`, `sortBy`, `order`, `page`, `limit`) |
| `GET` | `/api/tasks/:id` | Private | Get single task details |
| `PUT` | `/api/tasks/:id` | Private | Update task fields |
| `PATCH` | `/api/tasks/:id/status` | Private | Update task status (used by Kanban drag-and-drop) |
| `DELETE` | `/api/tasks/:id` | Private | Delete a task |

### `POST /api/tasks`
Body:
```json
{
  "title": "Implement JWT Cookie Auth",
  "description": "Use HttpOnly cookies with SameSite protection",
  "project": "65f1a2b3c4d5e6f7a8b9c0d1",
  "assignedTo": "65f1a2b3c4d5e6f7a8b9c0d2",
  "priority": "High",
  "status": "To Do",
  "dueDate": "2026-02-20"
}
```
Valid `priority`: `Low`, `Medium`, `High`, `Critical`.  
Valid `status`: `To Do`, `In Progress`, `In Review`, `Completed`.

---

## 5. Dashboard (`/api/dashboard`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Private | Returns summary counts, completion %, status/priority distributions, recent projects, and recent tasks |
