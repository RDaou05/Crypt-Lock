@echo off
echo Starting Crypt Lock Desktop App...
set BROWSER=none
start /B cmd /c "cd frontend && npm start"
timeout /t 8 /nobreak >nul
python desktop.py
