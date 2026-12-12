# StudyFlow — REST API Documentation

**Base URL:** `http://localhost:5000/api`  
**Authentication:** Bearer JWT (`Authorization: Bearer <token>`) on all protected routes.  
**Error Envelope:** `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

---

## 1. Health Check

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server status, environment, database connection state, and timestamp |

---

## 2. Authentication

| Method | Endpoint | Auth | Request Body / Params | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201`: `{ token, user }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200`: `{ token, user }` |
| `GET` | `/api/auth/me` | Protected | — | `200`: `{ user }` |
| `POST` | `/api/auth/logout` | Protected | — | `200`: Logout confirmation |

---

## 3. Dashboard & Notifications

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Protected | Returns `summary` (`totalTasks`, `completedTasks`, `pendingTasks`, `overdueTasks`, `completionPercentage`), `todaySchedule`, 7-day `weeklyProductivity`, and `recentActivities` |
| `GET` | `/api/dashboard/notifications` | Protected | Returns overdue tasks (respecting `preferences.overdueAlerts`) and today's upcoming study sessions |

---

## 4. Tasks

| Method | Endpoint | Auth | Query / Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | Protected | `?search=&status=&priority=&subjectId=&sortBy=&order=` | Lists student's tasks (`status` supports `overdue`; `sortBy` supports `dueDate`, `priority`, `createdAt`) |
| `POST` | `/api/tasks` | Protected | `{ title, description?, subjectId?, priority?, status?, dueDate }` | Creates task & logs `TASK_CREATED` |
| `GET` | `/api/tasks/:id` | Protected | `:id` (ObjectId) | Fetches task (owner-verified) |
| `PUT` | `/api/tasks/:id` | Protected | Partial/full task fields | Updates task & syncs `completedAt` |
| `PATCH` | `/api/tasks/:id/toggle` | Protected | — | Toggles `pending` ↔ `completed` |
| `DELETE` | `/api/tasks/:id` | Protected | `:id` (ObjectId) | Deletes task (owner-verified) |

---

## 5. Subjects

| Method | Endpoint | Auth | Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/subjects` | Protected | — | Lists subjects with aggregated `stats` (`totalTasks`, `completedTasks`, `pendingTasks`, `completionPercentage`) |
| `POST` | `/api/subjects` | Protected | `{ name, color?, description? }` | Creates subject (case-insensitive unique per user) |
| `PUT` | `/api/subjects/:id` | Protected | `{ name?, color?, description? }` | Updates subject |
| `DELETE` | `/api/subjects/:id` | Protected | — | Deletes subject, unlinks tasks (`subjectId: null`), and removes orphaned study sessions |

---

## 6. Study Timetable

| Method | Endpoint | Auth | Query / Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/timetable` | Protected | `?startDate=&endDate=&subjectId=` | Lists sessions sorted chronologically |
| `GET` | `/api/timetable/upcoming` | Protected | `?limit=` (default `6`) | Lists upcoming sessions from current date/time |
| `POST` | `/api/timetable` | Protected | `{ subjectId, title, date, startTime, endTime, notes? }` | Schedules session (`endTime > startTime` validated) |
| `PUT` | `/api/timetable/:id` | Protected | Partial/full session fields | Updates session |
| `DELETE` | `/api/timetable/:id` | Protected | — | Deletes session |

---

## 7. Productivity Analytics

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/overview` | Protected | Returns `taskBreakdown`, 7-day `weeklyStudyActivity`, and weekly `highlights` |
| `GET` | `/api/analytics/subjects` | Protected | Returns per-subject task completion % and scheduled `studyHours` |
| `GET` | `/api/analytics/trends` | Protected | Returns 14-day `dailyProductivity` and 6-month `monthlyCompletion` |

---

## 8. Profile & Settings

| Method | Endpoint | Auth | Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `PUT` | `/api/users/profile` | Protected | `{ name?, email?, semester?, bio?, preferences? }` | Updates personal info & study preferences |
| `PUT` | `/api/users/password` | Protected | `{ currentPassword, newPassword }` | Verifies current password & hashes new password |
