@echo off
setlocal enabledelayedexpansion

echo.
echo ================================================
echo     Resume ATS Checker - Startup Script
echo ================================================
echo.

REM Kill any existing processes on ports 3000 and 8000
echo Cleaning up old processes...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000"') do taskkill /PID %%a /F 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8000"') do taskkill /PID %%a /F 2>nul
timeout /t 1 /nobreak

REM Start Backend
echo.
echo [1/2] Starting Python Backend on port 8000...
cd /d "%~dp0python-backend"
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate.bat
start "ATS Checker Backend" cmd /k python -m api.main
timeout /t 3 /nobreak

REM Start Frontend
echo.
echo [2/2] Starting Next.js Frontend on port 3000...
cd /d "%~dp0next-frontend"
start "ATS Checker Frontend" cmd /k npm run dev
timeout /t 5 /nobreak

echo.
echo ================================================
echo     ✅ Servers Starting!
echo ================================================
echo.
echo Frontend:  http://localhost:3000
echo Backend:   http://localhost:8000
echo API Docs:  http://localhost:8000/docs
echo.
echo Both windows will open. Wait 5-10 seconds for servers to be ready.
echo.
pause
