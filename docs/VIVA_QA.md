# StudyFlow — 20 Important Viva Questions & Answers

### 1. What is StudyFlow and what problem does it solve?
**Answer:** StudyFlow is a full-stack MERN student productivity and study planner web application. It solves the fragmentation of academic planning by uniting task management, color-coded subjects, a weekly study timetable, live dashboard KPIs, and Recharts productivity analytics inside a single authenticated workspace.

### 2. Why did you choose the MERN stack for this project?
**Answer:** The MERN stack allows using JavaScript end-to-end across React (UI), Express/Node.js (REST API), and MongoDB/Mongoose (document database). Mongoose schemas handle flexible yet validated relationships (like `Task` referencing `Subject` and `User`), while React + Tailwind CSS enables a fast, responsive SPA.

### 3. How does authentication work in StudyFlow?
**Answer:** When a student registers or logs in, the backend verifies credentials, hashes/compares passwords using `bcryptjs`, and issues a signed JSON Web Token (JWT) containing `{ id, role }`. The React frontend stores the token in `localStorage` and attaches `Authorization: Bearer <token>` on every API request via an Axios request interceptor.

### 4. How do you ensure passwords are never leaked in API responses?
**Answer:** Three layers protect passwords: (1) `bcryptjs` hashes passwords with 10 salt rounds in a Mongoose `pre('save')` hook; (2) `password` has `select: false` on the `User` schema so normal queries exclude it; and (3) the schema's `toJSON` transform deletes `password` and `__v` before serialization.

### 5. What happens if a student modifies `req.body.role` to `"admin"` during registration?
**Answer:** The `register` controller ignores `req.body.role` and explicitly sets `role: 'student'`, preventing privilege escalation.

### 6. How do you prevent one student from accessing or modifying another student's tasks or timetable?
**Answer:** Every database query in Tasks, Subjects, Timetable, Dashboard, and Analytics strictly filters by `userId: req.user._id` (extracted from the verified JWT—never from request bodies). Single-record operations use `{ _id: req.params.id, userId: req.user._id }`, returning `404` if another student's ID is supplied.

### 7. Why did you use `await task.save()` instead of `findByIdAndUpdate()` when updating tasks?
**Answer:** Mongoose `pre('save')` hooks do not run on `findByIdAndUpdate()`. Calling `task.save()` ensures our hook automatically sets `completedAt = new Date()` when status changes to `'completed'` and clears `completedAt = null` if a task is reopened.

### 8. How does priority sorting work when `sortBy=priority` is requested?
**Answer:** Sorting strings alphabetically would misorder `'high'`, `'low'`, `'medium'`. Instead, `taskController.js` maps priorities to numeric weights (`high: 3, medium: 2, low: 1`) so sorting ascending or descending follows true urgency.

### 9. How did you handle time-range validation in `StudySession`?
**Answer:** Both `express-validator` and the `StudySession` Mongoose schema validate 24-hour `HH:mm` format with regex, and `timeStringToMinutes()` converts start and end times into minutes to assert `endTime > startTime`.

### 10. How did you prevent timezone date-shift bugs in the weekly timetable?
**Answer:** `parseCalendarDate()` parses `YYYY-MM-DD` strings explicitly into local calendar noon (`12:00:00`) when storing sessions and queries ranges using `00:00:00.000` to `23:59:59.999`, preventing UTC midnight offsets from shifting a session onto an adjacent day.

### 11. What happens when a student deletes a Subject that already has Tasks and Study Sessions?
**Answer:** `deleteSubject` runs a safe cleanup: it unlinks associated `Task` documents by setting `subjectId: null` (preserving the student's tasks as General tasks) and deletes dependent `StudySession` documents that require a valid `subjectId`.

### 12. How are Dashboard KPIs and Analytics charts calculated?
**Answer:** All numbers are computed server-side from actual MongoDB collections using Mongoose queries and `$group` / `$cond` aggregation pipelines in `dashboardService.js` and `analyticsService.js`—there are no hardcoded dummy metrics.

### 13. Why does the frontend use `useDebounce` on the task search input?
**Answer:** `useDebounce(search, 300)` waits 300 ms after the user stops typing before triggering `GET /api/tasks`, reducing unnecessary API calls and database load on every keystroke.

### 14. How does the Axios response interceptor handle expired JWT tokens?
**Answer:** When any API request receives `401 Unauthorized`, the Axios response interceptor clears `studyflow_token` from `localStorage` and dispatches a `studyflow:unauthorized` window event, which `AuthContext` listens to in order to reset auth state and redirect to `/login`.

### 15. How did you optimize frontend bundle size as the application grew?
**Answer:** Using `React.lazy()` and `<Suspense>` in `App.jsx` splits each route (`DashboardPage`, `TasksPage`, `SubjectsPage`, `TimetablePage`, `AnalyticsPage`, `SettingsPage`) into separate async chunks, keeping heavy dependencies like Recharts out of the initial login bundle.

### 16. How do user preferences in Settings affect the rest of the app?
**Answer:** `overdueAlerts` controls whether `GET /api/dashboard/notifications` includes overdue task reminders in the top navbar bell dropdown, and `compactView` adjusts card density in the weekly `WeeklyGrid` timetable.

### 17. How did you implement centralized error handling in Express?
**Answer:** Controllers wrap async handlers with `asyncHandler()` and throw custom `ApiError(statusCode, message)` instances. Express forwards all errors to `errorMiddleware.js`, which maps `ValidationError`, `CastError`, malformed JSON `SyntaxError`, and Mongo duplicate key (`11000`) errors into safe, consistent JSON responses.

### 18. Why did you add compound indexes in Mongoose models?
**Answer:** Indexes like `{ userId: 1, status: 1, dueDate: 1 }` on `Task`, `{ userId: 1, name: 1 }` (`unique: true`) on `Subject`, and `{ userId: 1, date: 1, startTime: 1 }` on `StudySession` speed up user-scoped queries and enforce uniqueness at the database level.

### 19. How did you test the backend without polluting your development database?
**Answer:** Automated tests use `node --test`, `supertest`, and `mongodb-memory-server`, which spins up an isolated in-memory MongoDB instance per test suite so Mongoose hooks, indexes, and queries are tested authentically across 23 test cases without touching development data.

### 20. How is the application deployed for production?
**Answer:** The React frontend builds into static assets (`vite build`) deployable on Vercel/Netlify with `VITE_API_URL` pointing to the Express API, while the Express backend deploys on Render/Railway with production environment variables (`MONGO_URI` on MongoDB Atlas, strong `JWT_SECRET`, and `CLIENT_URL` configured for CORS).
