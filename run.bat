@echo off
echo Starting Crypt Lock Desktop App...
start /B cmd /c "cd frontend && set BROWSER=none && npm start"
python desktop.py
