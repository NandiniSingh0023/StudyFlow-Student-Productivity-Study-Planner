# StudyFlow — Testing & Verification Report

## 1. Automated Backend Integration Suite

- **Test Runner:** Node.js built-in test runner (`node --test tests/*.test.js`)
- **HTTP Client:** `supertest`
- **Database Engine:** `mongodb-memory-server` (real MongoDB query, index, and Mongoose hook execution)
- **Last Executed Result:** **23 / 23 tests passed across 9 suites** (`0` failed, `0` skipped, `19.39s`)

### Coverage Matrix

| Test File | Scope Verified | Cases Passed |
| :--- | :--- | :---: |
| `backend/tests/auth.test.js` | Registration, bcrypt hashing, student role lock, duplicate `409`, validation `400`, login, JWT `401` guard, `/me`, `/logout`, `Activity` logging | 7 / 7 |
| `backend/tests/dashboard.test.js` | Protected `/api/dashboard`, KPI summary structure, 7-day weekly array, user-isolated `recentActivities`, `/notifications` | 2 / 2 |
| `backend/tests/tasks.test.js` | Task validation, create, search, status/overdue filter, logical priority sort, update, completion toggle (`completedAt` sync), delete, dashboard KPI sync, cross-user `404` isolation | 4 / 4 |
| `backend/tests/subjects.test.js` | Subject validation, case-insensitive duplicate guard (`409` per user, allowed across users), task-subject linkage & completion stats, task unlinking on delete, cross-user isolation | 4 / 4 |
| `backend/tests/timetable.test.js` | Timetable `401` guard, `endTime <= startTime` rejection (`400`), CRUD + date range query, `/upcoming`, dashboard `todaySchedule` sync, cascade session delete on subject delete, isolation | 4 / 4 |
| `backend/tests/analyticsAndProfile.test.js` | Overview/subject/trend aggregations from DB records, student isolation, profile & preference updates, `overdueAlerts: false` notification suppression, password verification & re-login | 2 / 2 |

---

## 2. Frontend Production Build Verification

- **Build Tool:** Vite (`vite build`)
- **Last Executed Result:** Exit code `0`, `2134 modules transformed`, zero chunk-size warnings after route-level `React.lazy` code splitting (`DashboardPage`, `TasksPage`, `SubjectsPage`, `TimetablePage`, `AnalyticsPage`, `SettingsPage`).

---

## 3. Security Verification Checklist

| Requirement | Implementation & Verification | Status |
| :--- | :--- | :---: |
| Password Hashing | `bcryptjs` (salt rounds = 10) in `User` pre-save hook; `select: false` + `toJSON` strip | Verified |
| Input Validation | `express-validator` + `validateRequest` middleware + Mongoose schema validators | Verified |
| Protected Routes | `protect` JWT middleware on `/api/auth/me`, `/logout`, `/dashboard`, `/tasks`, `/subjects`, `/timetable`, `/analytics`, `/users` | Verified |
| User Data Isolation | All queries scoped by `userId: req.user._id`; cross-user mutations tested to return `404` | Verified |
| Secrets Hygiene | `.env` gitignored; `.env.example` committed with placeholders only | Verified |

---

## 4. Postman Verification Guide

1. Import `docs/StudyFlow.postman_collection.json` into Postman.
2. Ensure backend server is running (`cd backend && npm.cmd run dev`) with MongoDB connected in `backend/.env`.
3. Run **Register Student** or **Login Student** — the collection test script automatically populates `{{token}}`.
4. Run requests across **Dashboard**, **Subjects**, **Tasks**, **Timetable**, **Analytics**, and **Profile & Settings**.
