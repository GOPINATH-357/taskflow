# TaskFlow: Task & Project Management System

A simplified Trello/Jira-style application. Teams create **workspaces** and **projects**, manage **tasks** on a **drag-and-drop board**, comment on tasks, get **in-app notifications**, and project managers get a **dashboard** of progress.

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.3, Spring Security, Spring Data JPA (Hibernate) |
| Auth | JWT (jjwt 0.12), BCrypt password hashing |
| Database | MySQL 8 |
| Frontend | React 18 (Vite), React Router, Axios, @hello-pangea/dnd (no UI library; custom CSS) |

---

## Features

- **Auth**: register / login with JWT; passwords stored as BCrypt hashes
- **Workspaces & projects**: the creator of a workspace becomes its ADMIN
- **Tasks**: create, assign, update, delete; status (To Do / In Progress / Completed), priority (Low / Medium / High), due date, labels, comments
- **Three layouts for work items**: **List** (grouped by state), **Board** (drag-and-drop Kanban) and **Spreadsheet** (sortable, every cell editable in place)
- **Drag-and-drop board**: move cards between columns and reorder them; the order is saved in the database
- **Side panel**: click any work item to edit its title, description and properties inline and to read or add comments, without leaving the page
- **Clean, Plane-style UI**: sidebar navigation, workspace switcher, project keys (e.g. `WR-12`), state and priority icons, and an Inbox for notifications
- **Team-member permissions** (enforced in the backend):

  | Action | ADMIN | MANAGER | MEMBER |
  |---|:-:|:-:|:-:|
  | Add/remove members, change roles | ✅ | ❌ | ❌ |
  | Create projects | ✅ | ✅ | ❌ |
  | View dashboard | ✅ | ✅ | ❌ |
  | Delete any task | ✅ | ✅ | only tasks they created |
  | Create/edit/move tasks, comment | ✅ | ✅ | ✅ |

- **In-app notifications**: when you are assigned a task, someone comments on your task, a task you're on changes status, or you're added to a workspace. Shown under a bell icon with an unread count.
- **Dashboard for Project Managers / Leads**: totals, completion %, overdue count, tasks by status and priority, team workload, and upcoming deadlines
- **Search / filter** on the board by text, label, priority and assignee

---

## How to run locally

### Prerequisites
- Java 17+ and Maven (or use IntelliJ IDEA, which has Maven built in)
- Node.js 18+
- MySQL 8 running on `localhost:3306` (or run `docker compose up -d` to start one)

### 1. Backend
```bash
cd backend
# Default DB login is root / root. Change it in application.properties
# or set environment variables DB_USER and DB_PASSWORD.
mvn spring-boot:run
```
The API starts on **http://localhost:8080**. The `taskdb` database and all tables are created automatically.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**.

### 3. Try it
1. Register two users (for example in a normal and an incognito window).
2. User A creates a workspace → creates a project → adds User B by email as MEMBER.
3. Create tasks, assign one to User B, and drag cards between columns.
4. Log in as User B: the bell shows the notification, and the dashboard is hidden (MEMBER role).

---

## Architecture

```
React (Vite)  ──HTTP + JWT──▶  Controller  ─▶  Service  ─▶  Repository  ─▶  MySQL
                                 (REST)     (business rules,   (Spring Data JPA)
                                             permission checks)
```

```
backend/src/main/java/com/taskflow
├── config/        SecurityConfig (JWT filter chain, CORS, BCrypt)
├── security/      JwtUtil, JwtAuthFilter, CurrentUser
├── entity/        User, Workspace, WorkspaceMember, Project, Task, Comment, Notification
├── repository/    Spring Data JPA interfaces
├── dto/           Request/response records (entities are never exposed directly)
├── service/       Business logic + AccessService (role checks)
├── controller/    REST endpoints
└── exception/     ApiException + GlobalExceptionHandler (uniform JSON errors)
```

### Database design
- `users` 1─* `workspace_members` *─1 `workspaces` (holds the **role**)
- `workspaces` 1─* `projects` 1─* `tasks` 1─* `comments`
- `tasks` *─1 `users` (assignee, created_by); `task_labels` stores labels
- `notifications` *─1 `users`

---

## REST API

All endpoints except `/api/auth/**` need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register, returns token |
| POST | `/api/auth/login` | Login, returns token |
| GET | `/api/users/me` | Current user |
| GET / POST | `/api/workspaces` | List my workspaces / create one |
| GET | `/api/workspaces/{id}` | Workspace details + my role |
| GET / POST | `/api/workspaces/{id}/members` | List / add member (ADMIN) |
| PATCH / DELETE | `/api/workspaces/{id}/members/{userId}` | Change role / remove (ADMIN) |
| GET / POST | `/api/workspaces/{id}/projects` | List / create project (ADMIN, MANAGER) |
| GET | `/api/projects/{id}` | Project details |
| GET / POST | `/api/projects/{id}/tasks` | List / create tasks |
| GET | `/api/projects/{id}/dashboard` | Dashboard (ADMIN, MANAGER) |
| PUT / DELETE | `/api/tasks/{id}` | Update / delete task |
| PATCH | `/api/tasks/{id}/status` | Move card `{status, position}` (drag and drop) |
| GET / POST | `/api/tasks/{id}/comments` | List / add comments |
| GET | `/api/notifications` | My latest notifications |
| GET | `/api/notifications/unread-count` | Unread badge count |
| PATCH | `/api/notifications/{id}/read`, `/api/notifications/read-all` | Mark as read |

Errors always come back as `{ "timestamp", "status", "message" }`.

---

## Design decisions

- **Stateless JWT auth**: no server sessions, so the API is easy to scale horizontally.
- **Permissions in the service layer** (`AccessService`): the UI hides buttons, but the backend is the real gatekeeper.
- **DTOs (Java records)** keep the API contract separate from the database entities.
- **Optimistic drag and drop**: the card moves instantly in the UI; if the server call fails, the board reloads from the server.
- **Positions are re-numbered** in both the source and target columns on every move, so the order is always consistent.

## Possible improvements
- Real-time updates with WebSockets instead of polling notifications
- Email notifications (Spring Mail) for assignments and due dates
- Pagination and activity history
- Deployment on AWS (EC2 + RDS MySQL + S3/CloudFront for the React build)
- Unit and integration tests (JUnit, Mockito, Testcontainers)
