# StudyFlow — Student Productivity & Study Planner

A modern, full-stack MERN (**MongoDB, Express, React, Node.js**) student productivity web application designed to help college students organize coursework, manage subject-wise tasks, plan weekly study timetables, and monitor productivity using real-time analytics.

---

## Key Features

- **JWT Authentication & Security**: Student registration, login, logout, bcrypt password hashing (`10` salt rounds), protected API & React routes, and strict user data isolation (`userId` ownership enforcement).
- **Student Dashboard**: Real-time KPI cards (Total, Completed, Pending, Overdue tasks), completion percentage bar, today's study schedule, upcoming sessions preview, weekly Recharts productivity preview, recent activity feed, and navbar notification alerts.
- **Task Management (CRUD)**: Create, edit, delete, toggle completion (`completedAt` tracking), debounced search, filter by status/priority/subject/overdue, and logical sorting by deadline or priority.
- **Subject Management**: Color-coded semester subjects with custom hex swatches, live task completion percentages, and safe cascade cleanup on deletion.
- **Weekly Study Timetable**: Interactive 7-day calendar grid highlighting today's schedule, week navigation, 24-hour time-range validation, and upcoming sessions list.
- **Productivity Analytics**: Interactive **Recharts** visualizations (Weekly Study Activity, Completed vs. Pending Donut, Subject-Wise Progress, 14-Day Daily Productivity Area Chart, Monthly Task Completion Trend) computed from real MongoDB records.
- **Profile & Settings**: Update personal/academic details (`semester`, `bio`), configure study goals & notification preferences (`overdueAlerts`, `compactView`), and change password securely.

---

## System Architecture

```text
+-------------------------------------------------------------------+
|                   FRONTEND (React 19 + Vite + Tailwind)           |
|  AuthContext | React Router | Axios Interceptors | Recharts       |
+---------------------------------+---------------------------------+
                                  | REST JSON + Bearer JWT
                                  v
+-------------------------------------------------------------------+
|                   BACKEND (Node.js + Express 4)                   |
|  Helmet | CORS | express-validator | JWT protect | ErrorHandler   |
+---------------------------------+---------------------------------+
                                  |
         +------------------------+------------------------+
         v                        v                        v
+-----------------+    +--------------------+    +------------------+
|   Controllers   |--->|      Services      |--->|  Mongoose Models |
| (Req / Res)     |    | (Dashboard/Activity|    | (User, Task,     |
+-----------------+    |  & Analytics Aggs) |    |  Subject,Session)|
                       +--------------------+    +--------+---------+
                                                          |
                                                          v
                                                +-------------------+
                                                |      MongoDB      |
                                                +-------------------+
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS 3, React Router DOM 7, Axios, Recharts, Lucide Icons, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose ODM, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, Helmet, CORS, Morgan |
| **Database** | MongoDB (Local or MongoDB Atlas) |
| **Testing** | Node Built-in Test Runner (`node --test`), Supertest, `mongodb-memory-server`, Postman |

---

## Folder Structure

```text
studyflow-student-planner/
├── frontend/
│   ├── src/
│   │   ├── components/       # common/, layout/, dashboard/, tasks/, subjects/, timetable/, analytics/, settings/, auth/
│   │   ├── context/          # AuthContext.jsx
│   │   ├── hooks/            # useAuth.js, useDebounce.js
│   │   ├── layouts/          # AuthLayout.jsx, DashboardLayout.jsx
│   │   ├── pages/            # Login, Register, Dashboard, Tasks, Subjects, Timetable, Analytics, Settings
│   │   ├── services/         # api.js + module API services
│   │   └── utils/            # dateUtils.js, formatters.js
│   ├── vercel.json           # SPA routing rewrite config for Vercel
│   └── package.json
├── backend/
│   ├── config/               # db.js
│   ├── controllers/          # Auth, Dashboard, Task, Subject, Timetable, Analytics, User
│   ├── middleware/           # authMiddleware.js, validateMiddleware.js, errorMiddleware.js
│   ├── models/               # User.js, Task.js, Subject.js, StudySession.js, Activity.js
│   ├── routes/               # Express route definitions
│   ├── services/             # activityService.js, dashboardService.js, analyticsService.js
│   ├── utils/                # ApiError.js, asyncHandler.js, generateToken.js, dateHelpers.js, ownership.js
│   ├── tests/                # 23 automated integration tests across 9 suites
│   └── server.js
├── docs/
│   ├── screenshots/          # Live rendered application screenshots
│   ├── API_DOCS.md
│   ├── DATABASE_SCHEMA.md
│   ├── DEPLOYMENT.md
│   ├── PROJECT_REPORT.md
│   ├── TEST_REPORT.md
│   ├── VIVA_QA.md
│   └── StudyFlow.postman_collection.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/NandiniSingh0023/StudyFlow-Student-Productivity-Study-Planner.git
cd StudyFlow-Student-Productivity-Study-Planner
```

### 2. Configure Environment Variables
Create `backend/.env` based on `.env.example`:
```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/studyflow
JWT_SECRET=your_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Install & Run Backend
```bash
cd backend
npm install
npm run dev
```

### 4. Install & Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Testing

Run all automated backend integration tests (23 tests across 9 suites using `supertest` and `mongodb-memory-server`):
```bash
cd backend
npm test
```

Verify the production frontend build:
```bash
cd frontend
npm run build
```

Import [`docs/StudyFlow.postman_collection.json`](docs/StudyFlow.postman_collection.json) into Postman for interactive API testing.

---

## Documentation

- [REST API Documentation](docs/API_DOCS.md)
- [Database Schema Documentation](docs/DATABASE_SCHEMA.md)
- [Testing & Verification Report](docs/TEST_REPORT.md)
- [Production Deployment Guide](docs/DEPLOYMENT.md)
- [College Project Report](docs/PROJECT_REPORT.md)
- [Viva Questions & Answers](docs/VIVA_QA.md)

---

## Application Screenshots

### Student Dashboard
![StudyFlow Dashboard](docs/screenshots/dashboard.png)

### Task Management
![StudyFlow Tasks](docs/screenshots/tasks.png)

### Subject Management
![StudyFlow Subjects](docs/screenshots/subjects.png)

### Weekly Study Timetable
![StudyFlow Timetable](docs/screenshots/timetable.png)

### Productivity Analytics
![StudyFlow Analytics](docs/screenshots/analytics.png)

### Profile & Settings
![StudyFlow Settings](docs/screenshots/settings.png)

### Authentication (Login)
![StudyFlow Login](docs/screenshots/login.png)

---

## Deployment

StudyFlow is configured for production deployment with **MongoDB Atlas** (Database), **Render** (Backend API), and **Vercel** (Frontend SPA). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for full step-by-step instructions.

- **Deployment Status:** Ready for cloud deployment (`frontend/vercel.json` + multi-origin `CLIENT_URL` CORS + `GET /` & `/api/health` configured).
- **Live Frontend URL:** *Pending deployment (Vercel)*
- **Live Backend API URL:** *Pending deployment (Render)*

---

## Final Project Checklist

- [x] **Authentication & Security:** Student registration, login, logout, JWT middleware, bcrypt hashing, input validation, and user data isolation (`userId` ownership checks).
- [x] **Core Modules:** Dashboard KPIs & activity feed, Task CRUD (filter/search/sort/complete), Subject management & cascade cleanup, Weekly Study Timetable, Recharts Productivity Analytics, and Profile/Settings preferences.
- [x] **Automated Testing:** `23 / 23` backend integration tests passing across `9` suites (`npm test`) and verified Vite production build (`npm run build`).
- [x] **Documentation & Deliverables:** README, API Docs, Database Schema, Test Report, Postman Collection, Deployment Guide, 7 live UI screenshots, College Project Report, and 20 Viva Q&As.
