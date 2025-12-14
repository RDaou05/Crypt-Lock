#!/bin/bash
echo "Starting Crypt Lock Desktop App..."

# Kill any existing processes
echo "Stopping existing processes..."
pkill -f "react-scripts start" 2>/dev/null
pkill -f "python.*app.py" 2>/dev/null
sleep 2

# Start React in background
echo "Starting React frontend..."
cd frontend
BROWSER=none PORT=3000 npm start &
REACT_PID=$!
cd ..

# Wait for React to start
echo "Waiting for React to start..."
sleep 8

# Start desktop app
echo "Starting desktop app..."
/Library/Frameworks/Python.framework/Versions/3.11/bin/python3 desktop.py