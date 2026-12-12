# StudyFlow — Production Deployment Guide

Follow these steps to deploy **StudyFlow** using **MongoDB Atlas** (Database), **Render** (Express Backend), and **Vercel** (React Frontend).

---

## Step 1: Set Up MongoDB Atlas

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with read/write permissions and save the username/password.
3. Under **Network Access**, allow `0.0.0.0/0` (or Render's outbound IPs) so the cloud backend can connect.
4. Click **Connect → Drivers** and copy your SRV connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/studyflow?retryWrites=true&w=majority
   ```

---

## Step 2: Deploy Backend API on Render

1. Sign in to [Render](https://render.com) and click **New → Web Service**.
2. Connect your GitHub repository: `NandiniSingh0023/StudyFlow-Student-Productivity-Study-Planner`.
3. Configure service settings:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = *(your MongoDB Atlas URI)*
   - `JWT_SECRET` = *(a 32+ character random secret string)*
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `http://localhost:5173` *(update with your Vercel URL in Step 4)*
5. Click **Create Web Service** and copy the deployed URL (e.g. `https://studyflow-api.onrender.com`).
6. Verify `https://<your-render-url>/api/health` returns `"database": "connected"`.

---

## Step 3: Deploy Frontend on Vercel

1. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import `NandiniSingh0023/StudyFlow-Student-Productivity-Study-Planner`.
3. Configure project settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variable**:
   - `VITE_API_URL` = `https://<your-render-url>/api`
5. Click **Deploy**. (`frontend/vercel.json` automatically handles SPA route refreshes.)

---

## Step 4: Link CORS Origin & Verify End-to-End

1. Copy your live Vercel URL (e.g. `https://studyflow-planner.vercel.app`).
2. In Render → **Environment**, update `CLIENT_URL` to:
   ```text
   https://studyflow-planner.vercel.app,http://localhost:5173
   ```
3. Redeploy/restart the Render service and test registering a student, creating subjects/tasks, scheduling a session, and viewing analytics on the live URL.
