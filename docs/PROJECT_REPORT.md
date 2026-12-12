# StudyFlow — Student Productivity and Study Planner
## College Internal Assessment Project Report (Semester 3 — Computer Science)

---

## 1. Abstract

**StudyFlow** is a full-stack web application developed using the MERN stack (**MongoDB, Express.js, React, and Node.js**) to help college students organize academic tasks, structure weekly study timetables, categorize coursework by subject, and track productivity through real-time visual analytics. Unlike static to-do templates or fragmented note-taking apps, StudyFlow provides authenticated multi-user isolation, persistent MongoDB storage, server-side aggregation pipelines, and responsive SaaS-grade dashboards across desktop, tablet, and mobile devices.

---

## 2. Introduction

College students juggle multiple subjects, overlapping assignment deadlines, laboratory submissions, and exam preparation schedules simultaneously. Without a centralized academic workspace, students often rely on scattered sticky notes, spreadsheets, or disconnected calendar reminders, resulting in missed deadlines and poor visibility into weekly study consistency.

**StudyFlow** addresses this gap by unifying task management, subject organization, weekly timetable scheduling, and data-driven analytics into a single responsive web platform backed by a secure RESTful API.

---

## 3. Problem Statement

Existing generic productivity tools are either overly complex enterprise project trackers or static frontend checklists lacking academic context, subject-level progress tracking, and real-time analytics. Students need a dedicated academic planner that:
1. Securely isolates each student's coursework and schedule behind authentication.
2. Connects tasks and study blocks directly to subjects.
3. Surfaces overdue tasks, today's sessions, and completion trends automatically from live database records.

---

## 4. Objectives

- Build a decoupled, maintainable React + Express + MongoDB full-stack architecture.
- Implement secure JWT authentication with `bcryptjs` password hashing and protected routes.
- Provide complete CRUD workflows for **Tasks**, **Subjects**, and **Study Sessions**.
- Compute live **Dashboard KPIs** and **Productivity Analytics** (Recharts) directly from database records.
- Ensure responsive usability across mobile, tablet, and desktop viewports.
- Verify correctness, data isolation, and error handling through automated integration tests.

---

## 5. Existing System

In conventional workflows, students manage coursework using:
- **Paper planners / plain notes**: No automated deadline sorting, overdue alerts, or progress metrics.
- **Generic to-do apps**: Lack semester subject grouping, weekly study-hour tracking, and academic analytics.
- **Standalone spreadsheets**: Prone to manual calculation errors and poor mobile usability.

---

## 6. Proposed System

StudyFlow introduces a unified SaaS web application featuring:
- **Stateless JWT Authentication** with automatic session rehydration and `401` interception.
- **Live Student Dashboard** displaying total, completed, pending, and overdue task counts alongside completion percentage, today's schedule, and recent activity timeline.
- **Searchable, Filterable Task Manager** with logical priority ranking and status toggling.
- **Color-Coded Subject Manager** calculating task completion percentages per course.
- **Weekly Timetable Grid** highlighting the current day and validating 24-hour time ranges.
- **Interactive Analytics Suite** powered by Recharts and MongoDB aggregations.
- **Profile & Preferences Panel** allowing students to configure daily study goals and notification preferences.

---

## 7. Software Requirements

- **Frontend:** React 19, Vite 6, Tailwind CSS 3, React Router DOM 7, Axios, Recharts, Lucide React, React Hot Toast
- **Backend:** Node.js (v24.x), Express.js 4, Mongoose 8, `bcryptjs`, `jsonwebtoken`, `express-validator`, Helmet, CORS, Morgan
- **Database:** MongoDB (Local Community Server or MongoDB Atlas)
- **Testing & Tooling:** Node Test Runner (`node --test`), Supertest, `mongodb-memory-server`, Postman, Git & GitHub

---

## 8. Hardware Requirements

- **Processor:** Dual-Core 2.0 GHz or higher (Intel Core i3 / AMD Ryzen 3 or equivalent)
- **RAM:** Minimum 4 GB (8 GB recommended for concurrent Vite, Node, and MongoDB execution)
- **Storage:** 1 GB free disk space for source code, dependencies, and database storage
- **Display:** 1280×720 or higher (responsive UI also supports 360px+ mobile viewports)

---

## 9. System Architecture

StudyFlow follows a **3-tier Client–Server–Database architecture**:
1. **Presentation Layer (`frontend/`)**: React SPA built with Vite and Tailwind CSS. Communicates exclusively with the backend via an Axios client that attaches `Authorization: Bearer <token>`.
2. **Application / API Layer (`backend/`)**: Express server structured into `routes/`, `middleware/`, `controllers/`, `services/`, and `utils/`. Validates inputs with `express-validator`, verifies JWTs in `protect`, and formats operational errors cleanly in `errorHandler`.
3. **Data Layer (MongoDB + Mongoose)**: Stores normalized documents across five collections (`users`, `subjects`, `tasks`, `studysessions`, `activities`) with compound indexes and schema-level validation.

---

## 10. Database Design

- **`User`**: `name`, `email` (unique), `password` (`select: false`, bcrypt hashed), `role`, `semester`, `bio`, `preferences` (`dailyStudyGoalHours`, `dailyTaskGoal`, `overdueAlerts`, `compactView`), `createdAt`.
- **`Subject`**: `userId` (ref `User`), `name` (unique per user), `color` (hex), `description`, `createdAt`.
- **`Task`**: `userId` (ref `User`), `subjectId` (optional ref `Subject`), `title`, `description`, `priority` (`low|medium|high`), `status` (`pending|in-progress|completed`), `dueDate`, `completedAt` (auto-synced via pre-save hook), `createdAt`.
- **`StudySession`**: `userId` (ref `User`), `subjectId` (ref `Subject`), `title`, `date`, `startTime`, `endTime` (`endTime > startTime` validated), `notes`, `createdAt`.
- **`Activity`**: `userId` (ref `User`), `action` (enum), `description`, `createdAt`.

*(Detailed field tables and indexes are documented in `docs/DATABASE_SCHEMA.md`.)*

---

## 11. Module Descriptions

1. **Authentication Module**: Handles registration, login, logout, JWT issuance, password hashing, and route guarding (`ProtectedRoute`, `AuthLayout`).
2. **Student Dashboard Module**: Aggregates KPIs, completion percentage, today's study schedule, upcoming sessions, 7-day productivity chart, and recent activities from `/api/dashboard`.
3. **Task Management Module**: Full CRUD with debounced search, status/priority/subject filters, overdue filtering, deadline/priority sorting, and one-click completion toggle.
4. **Study Timetable Module**: 7-day weekly grid with current-day highlight, week navigation, time-range validation, and upcoming sessions strip.
5. **Subject Management Module**: Color-coded subject cards with per-subject task completion bars and cascade cleanup when deleted.
6. **Productivity Analytics Module**: Five Recharts visualizations (Weekly Study Activity, Completed vs. Pending Donut, Subject-Wise Progress, 14-Day Daily Area Chart, 6-Month Completion Trend).
7. **Profile & Settings Module**: Personal info editing, study goal preferences (`overdueAlerts`, `compactView`), secure password change, and session logout.

---

## 12. Testing

- **Automated Backend Suite (`npm test`)**: 23 integration tests across 9 suites executed using `node --test`, `supertest`, and `mongodb-memory-server`. All **23 / 23 tests passed** covering authentication, dashboard aggregation, task CRUD, subject linkage, timetable CRUD, analytics calculations, profile/password updates, cascade deletes, and cross-user isolation.
- **Frontend Production Build (`npm run build`)**: Vite compiled 2,134 modules cleanly with route-level `React.lazy` code splitting and zero errors.
- **API Collection**: Verified endpoint contracts documented in `docs/StudyFlow.postman_collection.json`.

---

## 13. Results

All core modules function cohesively end-to-end. Students can register, manage color-coded subjects, create and filter tasks, schedule weekly study sessions, inspect live Recharts analytics calculated from real MongoDB documents, and customize profile preferences—with strict per-user data isolation verified across all endpoints.

---

## 14. Conclusion

**StudyFlow** demonstrates practical full-stack engineering principles including REST API design, schema modeling, JWT security, aggregation pipelines, modular React architecture, and automated integration testing—achieving a clean, portfolio-ready academic productivity platform.

---

## 15. Future Scope

- Pomodoro focus timer integrated directly with `StudySession` logging.
- Email or Web Push reminders for upcoming sessions and approaching deadlines.
- Collaborative study groups and shared course timetables.
- Calendar export (`.ics`) and Google Calendar synchronization.
