# 📖 Simple Guide - What I Did

## What Changed?

### 1. Database: SQLite → PostgreSQL ✅
- **Before:** Used SQLite (simple file database)
- **Now:** Uses PostgreSQL (professional database)
- **Why:** Better for production, supports more features

### 2. Added Sample Data ✅
- **4 Users:** Admin, Dispatcher, Safety Officer, Financial Analyst
- **6 Vehicles:** Vans, Trucks, Bikes
- **5 Drivers:** With different statuses
- **4 Trips:** Some completed, some in progress
- **Maintenance logs, Expenses, Fuel logs**

### 3. Added Role Management ✅
- Can change user roles (admin → employee, etc.)
- Via SQL or API

---

## What Files Were Created?

### Backend Files:
- `.env.example` - Database connection template
- `DATABASE-SETUP.md` - How to setup PostgreSQL
- `CHANGE-ROLES.md` - How to change user roles
- `setup.bat` - Windows setup script
- `prisma/seed.js` - Creates all sample data

### Documentation:
- `START-HERE.md` - Simple step-by-step guide
- `SIMPLE-GUIDE.md` - This file

---

## What You Need to Do:

### 1. Install PostgreSQL
- Use Docker (easiest) OR install manually
- See `START-HERE.md` Step 1

### 2. Create `.env` file
- Copy `backend/.env.example` to `backend/.env`
- Edit it with your database password

### 3. Run Setup Scripts
- Backend: Double-click `backend/setup.bat`
- Frontend: Double-click `frontend/setup.bat`

### 4. Start Servers
- Backend: `cd backend` then `npm run dev`
- Frontend: `cd frontend` then `npm run dev`

### 5. Open Browser
- Go to: http://localhost:5173
- Login with: `admin@fleetflow.com` / `admin123`

---

## How to Change Admin to Employee?

### Method 1: Using SQL (Easiest)

1. Open PowerShell
2. Type: `psql -U postgres -d fleetflow`
3. Enter password: `postgres`
4. Type: `UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';`
5. Type: `\q` to exit
6. Logout and login again in browser

### Method 2: Using API

1. Login to get token
2. Call: `PATCH /api/auth/users/USER_ID/role`
3. Send: `{ "role": "dispatcher" }`

See `CHANGE-ROLES.md` for details.

---

## Quick Commands Reference

```bash
# Backend Setup (first time)
cd backend
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js

# Backend Run
npm run dev

# Frontend Setup (first time)
cd frontend
npm install

# Frontend Run
npm run dev
```

---

## Summary

✅ Database changed to PostgreSQL  
✅ Added lots of sample data  
✅ Can change user roles  
✅ Created setup scripts  
✅ Created simple guides  

**Just follow `START-HERE.md` step by step!**
