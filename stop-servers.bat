@echo off
setlocal enabledelayedexpansion

echo.
echo Stopping all ATS Checker processes...
echo.

REM Kill backend
echo Stopping Backend (port 8000)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8000"') do (
    echo Killing process %%a
    taskkill /PID %%a /F 2>nul
)

REM Kill frontend
echo Stopping Frontend (port 3000)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000"') do (
    echo Killing process %%a
    taskkill /PID %%a /F 2>nul
)

timeout /t 2 /nobreak
echo.
echo ✓ All processes stopped.
pause
