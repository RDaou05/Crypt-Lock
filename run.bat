@echo off
echo Starting Crypt Lock Desktop App...
start /B cmd /c "cd frontend && set BROWSER=none && npm start"
timeout /t 8 /nobreak >nul
python desktop.py
