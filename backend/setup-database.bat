@echo off
echo ========================================
echo FleetFlow Database Setup
echo ========================================
echo.
echo This will:
echo 1. Generate Prisma client
echo 2. Create tables in database
echo 3. Add sample data
echo.
echo Make sure:
echo - PostgreSQL is running
echo - Database 'fleetflow' exists in pgAdmin
echo - .env file is configured
echo.
pause

echo.
echo Step 1: Generating Prisma client...
call npx prisma generate
if errorlevel 1 (
    echo ERROR: Prisma generate failed!
    pause
    exit /b 1
)

echo.
echo Step 2: Creating tables in database...
call npx prisma db push
if errorlevel 1 (
    echo ERROR: Database push failed!
    echo Make sure database 'fleetflow' exists in pgAdmin!
    echo See CREATE-DATABASE.md for instructions
    pause
    exit /b 1
)

echo.
echo Step 3: Adding sample data...
call node prisma/seed.js
if errorlevel 1 (
    echo ERROR: Seeding failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Database Setup Complete!
echo ========================================
echo.
echo Now run: npm run dev
echo.
pause
