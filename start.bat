@echo off
echo Starting Crypt Lock...
echo.

echo [1/3] Starting Backend Server...
start /B cmd /c "cd backend && python app.py"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Frontend...
start /B cmd /c "cd frontend && npm start"
timeout /t 10 /nobreak >nul

echo [3/3] Opening Browser...
start http://localhost:3000

echo.
echo Crypt Lock is running!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to stop all services...
pause >nul

taskkill /F /IM python.exe /T >nul 2>&1
taskkill /F /IM node.exe /T >nul 2>&1
