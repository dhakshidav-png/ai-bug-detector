# Deploying online (Render + Vercel, both free)

This gets you a real shareable link instead of `localhost`.

**Overview:**
- Backend (Java/Spring Boot) → **Render** (free web service)
- Frontend (React) → **Vercel** (free static hosting)
- Total cost: $0, no credit card required for either

⚠️ **One honest limitation:** Render's free tier has no persistent disk, so
the H2 database file may reset on a full redeploy (pushing new code). It
should survive normal sleep/wake cycles (free services sleep after 15 min
idle), just not guaranteed across every redeploy. Fine for a demo/portfolio
project; if you need guaranteed persistence, swap H2 for Render's free
PostgreSQL add-on later (ask me and I'll wire it up).

---

## Part 1 — Push your code to GitHub

Render and Vercel both deploy by connecting to a GitHub repo, so this has
to happen first.

1. Go to https://github.com, sign in (or create a free account)
2. Click the **+** icon (top right) → **New repository**
3. Name it something like `ai-bug-detector` → **Create repository**
4. On your own machine, open a terminal **in your project's root folder**
   (the one containing both `backend` and `frontend`) and run:

   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/ai-bug-detector.git
   git push -u origin main
   ```

   (Replace `YOUR_USERNAME` with your actual GitHub username. If `git` isn't
   installed, get it from https://git-scm.com/downloads first.)

---

## Part 2 — Deploy the backend on Render

1. Go to https://render.com → sign up (GitHub sign-in is easiest)
2. Click **New +** → **Web Service**
3. Connect your GitHub account, select your `ai-bug-detector` repo
4. Configure it:
   - **Name:** `ai-bug-detector-backend` (or anything)
   - **Root Directory:** `backend`
   - **Runtime:** **Docker** (it should auto-detect the Dockerfile)
   - **Instance Type:** Free
5. Under **Environment Variables**, add:
   | Key | Value |
   |---|---|
   | `GEMINI_API_KEY` | your real Gemini key |
   | `APP_CORS_ALLOWED_ORIGINS` | *(leave blank for now — you'll fill this in after deploying the frontend, see Part 4)* |
6. Click **Create Web Service**

Render will build and deploy — this takes a few minutes the first time.
Once done, you'll get a URL like:
```
https://ai-bug-detector-backend.onrender.com
```
**Copy this URL** — you need it for the next part.

---

## Part 3 — Deploy the frontend on Vercel

1. Go to https://vercel.com → sign up (GitHub sign-in is easiest)
2. Click **Add New** → **Project**
3. Import your `ai-bug-detector` GitHub repo
4. Configure it:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (should auto-detect)
5. Under **Environment Variables**, add:
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | the Render backend URL from Part 2, e.g. `https://ai-bug-detector-backend.onrender.com` |
6. Click **Deploy**

You'll get a URL like:
```
https://ai-bug-detector.vercel.app
```
**This is your real, shareable link.**

---

## Part 4 — Connect the two (fix CORS)

Go back to **Render** → your backend service → **Environment** tab, and set:

| Key | Value |
|---|---|
| `APP_CORS_ALLOWED_ORIGINS` | `https://ai-bug-detector.vercel.app` (your actual Vercel URL from Part 3) |

Save — Render will redeploy automatically with the updated setting.

---

## Testing it

Open your Vercel URL in a browser. Try logging in (`demo` / `demo123`),
analyzing code, and using the fix feature.

**First request may be slow (~60-90 seconds)** — this is expected. Render's
free tier "sleeps" the backend after 15 minutes of no traffic, and the
first request after that has to wake it back up. Subsequent requests are
fast until it sleeps again.

If something doesn't work, check:
- Render's **Logs** tab (see actual errors from the Java backend)
- Browser DevTools **Console** (F12) for frontend errors like CORS or
  network failures
