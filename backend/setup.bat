@echo off
echo ========================================
echo FleetFlow Backend Setup
echo ========================================
echo.

echo Step 1: Installing packages...
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)

echo.
echo Step 2: Generating Prisma client...
call npx prisma generate
if errorlevel 1 (
    echo ERROR: Prisma generate failed!
    pause
    exit /b 1
)

echo.
echo Step 3: Creating database tables...
call npx prisma db push
if errorlevel 1 (
    echo ERROR: Database setup failed!
    echo Make sure PostgreSQL is running and .env file exists!
    pause
    exit /b 1
)

echo.
echo Step 4: Adding sample data...
call node prisma/seed.js
if errorlevel 1 (
    echo ERROR: Seeding failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Now run: npm run dev
echo.
pause
