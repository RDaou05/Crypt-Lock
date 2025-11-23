#!/bin/bash
echo "Starting Crypt Lock Desktop App..."
cd frontend && BROWSER=none npm start &
sleep 8
cd ..
python3 desktop.py