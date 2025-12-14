@echo off
echo Starting Crypt Lock Desktop App...
start /B cmd /c "cd frontend && npm start"
python desktop.py
