# Quick Fix Guide

## Error: "Failed running 'src/server.js'"

This usually means something is missing. Follow these steps:

### Step 1: Check What's Missing

Run this command:
```bash
node check-setup.js
```

It will tell you what's wrong.

### Step 2: Common Fixes

#### If missing node_modules:
```bash
npm install
```

#### If Prisma client missing:
```bash
npx prisma generate
```

#### If database not connected:
1. Make sure PostgreSQL is running
2. Check `.env` file has correct DATABASE_URL
3. Test connection:
   ```bash
   npx prisma db push
   ```

### Step 3: Try Starting Again

```bash
npm run dev
```

---

## Common Errors & Solutions

### Error: "Cannot find module"
**Fix:** Run `npm install`

### Error: "PrismaClient is not configured"
**Fix:** Run `npx prisma generate`

### Error: "Can't reach database server"
**Fix:** 
- Check PostgreSQL is running
- Check `.env` DATABASE_URL is correct
- Test: `psql -U postgres -d fleetflow`

### Error: "Port 3001 already in use"
**Fix:** 
- Close other programs using port 3001
- Or change PORT in `.env` file

---

## Complete Setup (If Nothing Works)

Run these commands **in order**:

```bash
cd D:\Oddo\backend

# 1. Install packages
npm install

# 2. Generate Prisma client
npx prisma generate

# 3. Setup database
npx prisma db push

# 4. Add sample data
node prisma/seed.js

# 5. Start server
npm run dev
```

---

## Still Not Working?

1. **Check the actual error message** - Look at the terminal output for the red error text
2. **Copy the error** and share it
3. **Check PostgreSQL is running:**
   ```bash
   docker ps
   # or
   pg_isready
   ```
