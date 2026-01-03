# Basic Login / Signup Prototype (No Sessions)

This is a minimal full-stack demo app to test AI-generated code.

- Backend: Node.js + Express + Sequelize + **SQLite** (file-based DB)
- Frontend: React (hooks) + react-router-dom
- Auth: basic email/password with bcrypt hashing; frontend "login state" stored
  in localStorage only (no real authentication, **not for production**).

---

## How to Run

> You can run **only the backend**, **only the frontend**, or **both**.

### Option A – Run the backend (server) only

From the project root:

```bash
cd "C:\Users\samkit jain\Dropbox\PC\Desktop\login_signin\Assignment-1\backend"
npm install
npm run dev   # starts the backend server
```

### Option B – Run the frontend (React app) only

From the project root, in a new terminal:

```bash
cd "C:\Users\samkit jain\Dropbox\PC\Desktop\login_signin\Assignment-1\frontend"
npm install
npm start     # starts the frontend dev server
```

### Option C – Run both (full app)

1. **Terminal 1 – Backend**
   ```bash
   cd "C:\Users\samkit jain\Dropbox\PC\Desktop\login_signin\Assignment-1\backend"
   npm install
   npm run dev
   ```

2. **Terminal 2 – Frontend**
   ```bash
   cd "C:\Users\samkit jain\Dropbox\PC\Desktop\login_signin\Assignment-1\frontend"
   npm install
   npm start
   ```

---

## 1. Backend Setup

From this directory:

```bash
cd backend
copy .env.example .env  # or manually create .env from the example
```

`.env` for SQLite (no DB server needed):

```env
SQLITE_STORAGE=./data.sqlite
PORT=5000
BCRYPT_SALT_ROUNDS=10
```

Install dependencies and start the backend:

```bash
cd backend
npm install
npm run dev    # or: npm start
```

The backend runs on `http://localhost:5000` and exposes:

- `POST /api/auth/signup`
- `POST /api/auth/login`

Sequelize will create a `Users` table in `data.sqlite` on first run.

## 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000`.

Routes:

- `/login` – login page
- `/signup` – signup page
- `/dashboard` – basic protected page (checks localStorage)

## 3. How It Works (Simplified)

- Signup: sends `fullName`, `email`, `password` to `/api/auth/signup`.
  - Backend hashes password with bcrypt and stores user in SQLite.
- Login: sends `email`, `password` to `/api/auth/login`.
  - Backend verifies credentials.
  - On success, frontend stores `{ id, fullName, email }` in `localStorage`.
- Dashboard: reads `localStorage.user`; if missing, redirects to `/login`.
- Logout: clears `localStorage.user` on the frontend and redirects to `/login`.

Again: this is **not secure** and is intended only for quick prototyping and
AI capability testing.
