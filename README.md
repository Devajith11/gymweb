# FitPulse | Gym Routine & Food Tracker (MERN + Supabase)

A modern MERN stack fitness app with **Supabase Google Sign-In**, weekly gym routine planning, daily food/macro logging, and a real-time progress dashboard.

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally on `mongodb://localhost:27017`

### Start both servers (one command)
```powershell
npm run dev
```
- **Backend API** → [http://localhost:5000](http://localhost:5000)
- **Frontend UI** → [http://localhost:5174](http://localhost:5174)

---

## 🔑 Enable Google Sign-In via Supabase (5 minutes)

Supabase manages Google OAuth for you — no Google Cloud Console setup needed.

### Step 1 — Create a free Supabase project
1. Go to [https://supabase.com](https://supabase.com) and sign up / log in.
2. Click **New Project**, choose a name, set a password, pick a region, click **Create project**.

### Step 2 — Enable Google OAuth in Supabase
1. In your Supabase project, go to **Authentication → Providers**.
2. Find **Google** and toggle it **ON**.
3. You will need a Google **Client ID** and **Client Secret** from Google Cloud Console:
   - Go to [https://console.cloud.google.com](https://console.cloud.google.com) → **APIs & Services → Credentials**.
   - Create an **OAuth 2.0 Client ID** (Web application).
   - Set **Authorized redirect URI** to your Supabase callback URL shown on the Supabase Google provider page (looks like `https://your-project-id.supabase.co/auth/v1/callback`).
   - Copy the Client ID and Secret back into Supabase and save.

### Step 3 — Add your Supabase keys to the project

#### `backend/.env`
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gym-tracker
JWT_SECRET=gym_tracker_super_secret_jwt_key_2026_dev

SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here   # Settings → API → Service Role (secret)
```

#### `frontend/.env`
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here  # Settings → API → anon public
```

> 🔒 **SUPABASE_SERVICE_KEY** is secret — never expose it in the frontend.  
> **VITE_SUPABASE_ANON_KEY** is the safe public key — use this in the frontend only.

### Step 4 — Set the Site URL in Supabase
1. Go to **Authentication → URL Configuration** in your Supabase project.
2. Set **Site URL** to `http://localhost:5174`.
3. Add `http://localhost:5174` to **Redirect URLs**.

### Step 5 — Restart and test
```powershell
npm run dev
```
Open [http://localhost:5174](http://localhost:5174) — the **Continue with Google** button will appear. Click it, sign in, and you are in!

---

## 🧪 Developer Sandbox Mode (No Supabase needed)

If Supabase is not yet configured, the app automatically falls back to sandbox mode:
1. Open [http://localhost:5174](http://localhost:5174).
2. Click **🚀 Open Developer Login**.
3. Enter any name and email → **Login to Sandbox**.

All gym routine and food logging features are fully functional in sandbox mode.

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| [backend/.env](file:///c:/Users/Devajith%20P/intenship%20day%202/backend/.env) | Backend secrets (Supabase service key, Mongo URI) |
| [frontend/.env](file:///c:/Users/Devajith%20P/intenship%20day%202/frontend/.env) | Frontend public keys (Supabase anon key) |
| [backend/utils/supabase.js](file:///c:/Users/Devajith%20P/intenship%20day%202/backend/utils/supabase.js) | Shared Supabase admin client |
| [backend/middleware/auth.js](file:///c:/Users/Devajith%20P/intenship%20day%202/backend/middleware/auth.js) | JWT / Supabase token verification |
| [backend/routes/auth.js](file:///c:/Users/Devajith%20P/intenship%20day%202/backend/routes/auth.js) | Auth routes (sync, mock, config) |
| [frontend/src/supabaseClient.js](file:///c:/Users/Devajith%20P/intenship%20day%202/frontend/src/supabaseClient.js) | Frontend Supabase client |
| [frontend/src/App.jsx](file:///c:/Users/Devajith%20P/intenship%20day%202/frontend/src/App.jsx) | Session lifecycle & auth state |
| [frontend/src/components/LandingPage.jsx](file:///c:/Users/Devajith%20P/intenship%20day%202/frontend/src/components/LandingPage.jsx) | Google login button & sandbox form |
