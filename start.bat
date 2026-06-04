@echo off
REM Start both backend and frontend servers

echo Starting Resume ATS Checker...
echo.

REM Start Python backend
echo Starting Python backend on port 8000...
cd python-backend
call venv\Scripts\activate.bat
start "ATS Checker Backend" python -m api.main
timeout /t 2
echo.

REM Start Next.js frontend
echo Starting Next.js frontend on port 3000...
cd ..\next-frontend
start "ATS Checker Frontend" npm run dev

echo.
echo ============================================
echo All servers starting!
echo ============================================
echo.
echo Frontend:  http://localhost:3000
echo API:       http://localhost:8000
echo API Docs:  http://localhost:8000/docs
echo.
pause
