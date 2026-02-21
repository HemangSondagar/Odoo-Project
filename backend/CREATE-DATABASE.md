# How to Create Database in pgAdmin

## Step 1: Open pgAdmin

1. Open **pgAdmin** (should be installed with PostgreSQL)
2. Enter your PostgreSQL password when asked

## Step 2: Connect to Server

1. In the left sidebar, expand **Servers**
2. Click on **PostgreSQL 15** (or your version)
3. Enter password: `postgres` (or your password)
4. Click **OK**

## Step 3: Create Database

### Method 1: Using pgAdmin GUI

1. **Right-click** on **Databases** in left sidebar
2. Click **Create** → **Database...**
3. In the **General** tab:
   - **Database name:** `fleetflow`
   - Click **Save**

### Method 2: Using SQL Query

1. Click on **PostgreSQL 15** server
2. Click **Tools** → **Query Tool**
3. Paste this SQL:
   ```sql
   CREATE DATABASE fleetflow;
   ```
4. Click **Execute** (or press F5)
5. You should see: "Query returned successfully"

## Step 4: Verify Database Created

1. In left sidebar, expand **Databases**
2. You should see **fleetflow** database ✅

---

## Step 5: Setup Tables (Run Prisma)

After creating the database, go back to terminal and run:

```bash
cd D:\Oddo\backend

# Generate Prisma client
npx prisma generate

# Create tables in database
npx prisma db push

# Add sample data
node prisma/seed.js
```

---

## Troubleshooting

### "Database already exists"
- That's OK! Just continue with `npx prisma db push`

### "Connection refused"
- Make sure PostgreSQL service is running
- Check `.env` file has correct connection string

### "Password authentication failed"
- Check your `.env` file - make sure password matches pgAdmin password

---

## Quick SQL Commands (if needed)

Open **Query Tool** in pgAdmin and run:

```sql
-- Create database
CREATE DATABASE fleetflow;

-- Check if database exists
SELECT datname FROM pg_database WHERE datname = 'fleetflow';

-- Delete database (if you need to start over)
DROP DATABASE fleetflow;
```

---

## After Database is Created

Run these commands in terminal:

```bash
cd D:\Oddo\backend
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run dev
```

Then refresh your browser - Maintenance and Expenses pages should work!
