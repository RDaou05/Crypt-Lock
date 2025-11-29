#!/bin/bash
echo "Starting Crypt Lock Desktop App..."

# Start React in background
cd frontend
BROWSER=none npm start &
REACT_PID=$!
cd ..

# Wait for React to start
echo "Waiting for React to start..."
sleep 8

# Check if React started successfully
if ps -p $REACT_PID > /dev/null; then
    echo "React started on port 3000"
else
    echo "Failed to start React"
    exit 1
fi

# Start desktop app
python3 desktop.py