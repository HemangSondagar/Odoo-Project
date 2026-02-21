# Database Setup Guide

## PostgreSQL Setup

### Option 1: Local PostgreSQL Installation

1. **Install PostgreSQL** (if not installed):
   - Windows: Download from https://www.postgresql.org/download/windows/
   - Or use: `winget install PostgreSQL.PostgreSQL` (Windows 11)
   - Mac: `brew install postgresql`
   - Linux: `sudo apt-get install postgresql` (Ubuntu/Debian)

2. **Create Database**:
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE fleetflow;
   
   # Exit
   \q
   ```

3. **Create `.env` file** in `backend/` folder:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/fleetflow?schema=public"
   JWT_SECRET="your-secret-key-change-in-production"
   PORT=3001
   ```
   
   Replace `YOUR_PASSWORD` with your PostgreSQL password.

### Option 2: Docker PostgreSQL (Easiest)

1. **Run PostgreSQL in Docker**:
   ```bash
   docker run --name fleetflow-db \
     -e POSTGRES_PASSWORD=postgres \
     -e POSTGRES_DB=fleetflow \
     -p 5432:5432 \
     -d postgres:15
   ```

2. **Create `.env` file**:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fleetflow?schema=public"
   JWT_SECRET="your-secret-key-change-in-production"
   PORT=3001
   ```

### Option 3: Free Cloud PostgreSQL (Supabase/Neon/Railway)

1. **Create account** at:
   - Supabase: https://supabase.com
   - Neon: https://neon.tech
   - Railway: https://railway.app

2. **Copy connection string** and paste in `.env`:
   ```env
   DATABASE_URL="postgresql://user:pass@host:5432/dbname?sslmode=require"
   ```

---

## Setup Steps

1. **Copy `.env.example` to `.env`**:
   ```bash
   cd backend
   copy .env.example .env  # Windows
   # or
   cp .env.example .env    # Mac/Linux
   ```

2. **Edit `.env`** with your database URL

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```

5. **Push schema to database**:
   ```bash
   npx prisma db push
   ```

6. **Seed database** (creates users, vehicles, drivers, trips, etc.):
   ```bash
   node prisma/seed.js
   ```

7. **Start server**:
   ```bash
   npm run dev
   ```

---

## MongoDB Option (Alternative)

If you prefer MongoDB, you'll need to:

1. **Install MongoDB** or use MongoDB Atlas (free cloud)
2. **Switch Prisma to MongoDB** (requires schema changes)
3. **Use Mongoose** instead of Prisma (easier for MongoDB)

**Note:** The current setup uses Prisma which works best with PostgreSQL. For MongoDB, I recommend using Mongoose directly. Let me know if you want MongoDB setup!

---

## Changing User Roles

### Via API:

**Update user role:**
```bash
PATCH /api/auth/users/:userId/role
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "role": "dispatcher"
}
```

**Available roles:**
- `fleet_manager` - Full access
- `dispatcher` - Create/manage trips
- `safety_officer` - Monitor drivers, licenses
- `financial_analyst` - View reports, expenses

**List all users:**
```bash
GET /api/auth/users
Authorization: Bearer YOUR_TOKEN
```

### Via Database (Direct SQL):

```sql
-- Connect to database
psql -U postgres -d fleetflow

-- Update user role
UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';

-- View all users
SELECT email, name, role FROM "User";
```

---

## Default Users (from seed)

All users have password: `admin123`

- `admin@fleetflow.com` - fleet_manager
- `dispatcher@fleetflow.com` - dispatcher
- `safety@fleetflow.com` - safety_officer
- `finance@fleetflow.com` - financial_analyst

---

## Troubleshooting

**Error: "relation does not exist"**
- Run: `npx prisma db push`

**Error: "Connection refused"**
- Check PostgreSQL is running: `pg_isready`
- Check `.env` DATABASE_URL is correct

**Error: "password authentication failed"**
- Verify password in `.env` matches PostgreSQL password
