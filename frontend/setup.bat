@echo off
echo ========================================
echo FleetFlow Frontend Setup
echo ========================================
echo.

echo Installing packages...
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed!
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
