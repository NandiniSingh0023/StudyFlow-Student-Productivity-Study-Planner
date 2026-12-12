# StudyFlow — Database Schema Documentation

StudyFlow uses **MongoDB** with **Mongoose ODM**. Every user-owned collection stores a `userId` reference to `User` and enforces strict query-level and ownership isolation.

---

## Entity Relationship Overview

```text
User (1) ──< (N) Subject
User (1) ──< (N) Task ──> (0..1) Subject
User (1) ──< (N) StudySession ──> (1) Subject
User (1) ──< (N) Activity
```

---

## 1. `User` (`backend/models/User.js`)

| Field | Type | Constraints & Defaults |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed, 2–60 chars |
| `email` | String | Required, unique, lowercase, valid email regex |
| `password` | String | Required, min 6 chars, `select: false`, bcrypt-hashed (10 salt rounds) |
| `role` | String | Enum `['student', 'admin']`, default `'student'` |
| `semester` | String | Optional, max 40 chars |
| `bio` | String | Optional, max 200 chars |
| `preferences.dailyStudyGoalHours` | Number | Range 1–16, default `4` |
| `preferences.dailyTaskGoal` | Number | Range 1–50, default `5` |
| `preferences.overdueAlerts` | Boolean | Default `true` |
| `preferences.compactView` | Boolean | Default `false` |
| `createdAt`, `updatedAt` | Date | Auto-managed via `timestamps: true` |

**Security:** `toJSON` transform deletes `password` and `__v`. Pre-save hook hashes `password` only when modified.

---

## 2. `Subject` (`backend/models/Subject.js`)

| Field | Type | Constraints & Defaults |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `'User'`, required, indexed |
| `name` | String | Required, trimmed, 2–50 chars |
| `color` | String | Required, hex regex `#RGB` / `#RRGGBB`, default `'#2563EB'` |
| `description` | String | Optional, max 250 chars |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

**Indexes:** `{ userId: 1 }` and compound unique `{ userId: 1, name: 1 }`.

---

## 3. `Task` (`backend/models/Task.js`)

| Field | Type | Constraints & Defaults |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `'User'`, required, indexed |
| `subjectId` | ObjectId | Ref `'Subject'`, nullable (`null` for general tasks) |
| `title` | String | Required, trimmed, 2–120 chars |
| `description` | String | Optional, max 1000 chars |
| `priority` | String | Enum `['low', 'medium', 'high']`, default `'medium'` |
| `status` | String | Enum `['pending', 'in-progress', 'completed']`, default `'pending'` |
| `dueDate` | Date | Required |
| `completedAt` | Date | Auto-set when `status === 'completed'`; cleared when reopened |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

**Indexes:** `{ userId: 1 }`, `{ userId: 1, status: 1, dueDate: 1 }`, `{ userId: 1, subjectId: 1 }`, `{ userId: 1, createdAt: -1 }`.

---

## 4. `StudySession` (`backend/models/StudySession.js`)

| Field | Type | Constraints & Defaults |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `'User'`, required, indexed |
| `subjectId` | ObjectId | Ref `'Subject'`, required |
| `title` | String | Required, trimmed, 2–100 chars |
| `date` | Date | Required (normalized to calendar noon) |
| `startTime` | String | Required, 24h `'HH:mm'` regex |
| `endTime` | String | Required, 24h `'HH:mm'` regex, validated `endTime > startTime` |
| `notes` | String | Optional, max 500 chars |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

**Indexes:** `{ userId: 1 }`, `{ userId: 1, date: 1, startTime: 1 }`.

---

## 5. `Activity` (`backend/models/Activity.js`)

| Field | Type | Constraints & Defaults |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Ref `'User'`, required, indexed |
| `action` | String | Required enum (`AUTH_*`, `TASK_*`, `SUBJECT_*`, `SESSION_*`, `PROFILE_UPDATED`, `PASSWORD_UPDATED`) |
| `description` | String | Required, max 250 chars |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

**Indexes:** `{ userId: 1 }`, `{ userId: 1, createdAt: -1 }`.
