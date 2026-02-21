# How to Run FleetFlow

## ⚠️ Important: Don't open `index.html` directly!

This is a **React app** that needs a development server. Opening `index.html` in a browser will show a blank page because:
- The browser can't process JSX files (`.jsx`)
- Vite needs to compile and serve the files
- The app needs the backend API running

---

## ✅ Correct Way to Run

### Step 1: Install Dependencies (First Time Only)

**Terminal 1 - Backend:**
```bash
cd d:\Oddo\backend
npm install
```

**Terminal 2 - Frontend:**
```bash
cd d:\Oddo\frontend
npm install
```

---

### Step 2: Setup Database (First Time Only)

**In Terminal 1 (backend folder):**
```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

This creates the SQLite database and adds a demo user.

---

### Step 3: Start Backend Server

**In Terminal 1 (backend folder):**
```bash
npm run dev
```

You should see:
```
FleetFlow API running at http://localhost:3001
```

**Keep this terminal open!**

---

### Step 4: Start Frontend Server

**Open a NEW Terminal 2 (frontend folder):**
```bash
cd d:\Oddo\frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

### Step 5: Open in Browser

Open your browser and go to:
**http://localhost:5173**

You should see the FleetFlow login page!

**Login credentials:**
- Email: `admin@fleetflow.com`
- Password: `admin123`

---

## 🐛 Troubleshooting

### Blank page still appears?

1. **Check both servers are running:**
   - Backend: http://localhost:3001 (should show `{"ok":true}` at `/api/health`)
   - Frontend: http://localhost:5173

2. **Check browser console (F12):**
   - Look for errors in the Console tab
   - Common issues:
     - `Failed to fetch` → Backend not running
     - `Cannot find module` → Run `npm install` in frontend
     - `SyntaxError` → Check Node.js version (need Node 18+)

3. **Clear browser cache:**
   - Press `Ctrl+Shift+R` to hard refresh

4. **Check Node.js version:**
   ```bash
   node --version
   ```
   Should be 18.0.0 or higher

---

## 📝 Quick Commands Reference

```bash
# Backend
cd backend
npm install          # Install dependencies
npm run dev         # Start server

# Frontend  
cd frontend
npm install          # Install dependencies
npm run dev         # Start dev server
```

---

## 🎯 What's Happening?

- **Backend (port 3001):** Provides REST API endpoints
- **Frontend (port 5173):** React app that talks to backend
- **Vite:** Compiles JSX → JavaScript, serves files, hot reload
- **Proxy:** Frontend `/api` requests → Backend `http://localhost:3001`

You **must** run both servers for the app to work!
