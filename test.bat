@echo off
REM Quick test script for ATS Checker API

echo Testing ATS Checker API...
echo.

REM Test health check
echo 1 Testing /health endpoint...
powershell -Command "Invoke-RestMethod -Uri 'http://localhost:8000/health' -Method Get | ConvertTo-Json"
echo.

REM Test score calculation
echo 2 Testing /api/score endpoint...
powershell -Command "$payload = @{resume_text='Python Django React SQL AWS Docker'; jd_text='Seeking Python with Django, React, SQL, Docker experience'} | ConvertTo-Json; Invoke-RestMethod -Uri 'http://localhost:8000/api/score' -Method Post -ContentType 'application/json' -Body $payload | ConvertTo-Json -Depth 10"

echo.
echo All tests completed!
echo.
echo Frontend at: http://localhost:3000
echo Backend at: http://localhost:8000
echo API docs at: http://localhost:8000/docs
