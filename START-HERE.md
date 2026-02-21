# 🚀 START HERE - Simple Setup Guide

Follow these steps **one by one**. Don't skip any step!

---

## Step 1: Install PostgreSQL Database

### Option A: Using Docker (Easiest - Recommended)

1. Open PowerShell or Command Prompt
2. Run this command:
   ```bash
   docker run --name fleetflow-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=fleetflow -p 5432:5432 -d postgres:15
   ```
3. Wait for it to download and start (takes 1-2 minutes)
4. Done! Database is running ✅

### Option B: Install PostgreSQL Manually

1. Download from: https://www.postgresql.org/download/windows/
2. Install it (remember the password you set!)
3. Done ✅

---

## Step 2: Setup Backend

1. Open PowerShell/Command Prompt
2. Go to backend folder:
   ```bash
   cd d:\Oddo\backend
   ```

3. Create `.env` file:
   - Copy `env.example` file and rename it to `.env`
   - Or create new file named `.env` with this content:
     ```
     DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fleetflow?schema=public
     JWT_SECRET=my-secret-key-123
     PORT=3001
     ```
   - **If you set a different PostgreSQL password**, change `postgres` in DATABASE_URL to your password

4. Install packages:
   ```bash
   npm install
   ```

5. Setup database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

6. Add sample data:
   ```bash
   node prisma/seed.js
   ```

7. Start backend server:
   ```bash
   npm run dev
   ```
   
   You should see: `FleetFlow API running at http://localhost:3001` ✅

**Keep this window open!**

---

## Step 3: Setup Frontend

1. Open a **NEW** PowerShell/Command Prompt window
2. Go to frontend folder:
   ```bash
   cd d:\Oddo\frontend
   ```

3. Install packages:
   ```bash
   npm install
   ```

4. Start frontend:
   ```bash
   npm run dev
   ```
   
   You should see: `Local: http://localhost:5173/` ✅

---

## Step 4: Open in Browser

1. Open your web browser (Chrome, Edge, Firefox)
2. Go to: **http://localhost:5173**
3. You should see the login page! ✅

---

## Step 5: Login

Use these credentials:

- **Email:** `admin@fleetflow.com`
- **Password:** `admin123`

Click "Sign in" ✅

---

## 🎉 You're Done!

You should now see the FleetFlow dashboard!

---

## ❓ How to Change Admin to Employee?

### Simple Method (Using SQL):

1. Open PowerShell
2. Connect to database:
   ```bash
   psql -U postgres -d fleetflow
   ```
   (Enter password if asked: `postgres`)

3. Run this command:
   ```sql
   UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';
   ```

4. Type `\q` to exit

5. **Logout and login again** in the browser for changes to take effect

### Available Roles:
- `fleet_manager` - Full access (admin)
- `dispatcher` - Can create trips
- `safety_officer` - Monitor drivers
- `financial_analyst` - View reports

---

## 🐛 Problems?

### "Cannot connect to database"
- Make sure PostgreSQL is running (Docker container or service)
- Check `.env` file has correct password

### "npm: command not found"
- Install Node.js from: https://nodejs.org/
- Restart your computer after installing

### "Port already in use"
- Close other programs using port 3001 or 5173
- Or change PORT in `.env` file

### Blank page in browser
- Make sure BOTH backend and frontend are running
- Check browser console (F12) for errors

---

## 📞 Need Help?

Check these files:
- `DATABASE-SETUP.md` - Database details
- `CHANGE-ROLES.md` - Change user roles
- `README.md` - Full documentation
