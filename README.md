# Crypt Lock - Password Manager

A secure password manager built with React, Firebase, and Python.

## Features
- User authentication with Firebase Auth
- Encrypted password storage
- Add, view, and delete passwords
- Client-side encryption with Python backend

## Tech Stack
- **Frontend**: React.js
- **Backend**: Python Flask
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth

## Setup

### Quick Start (Windows)
1. Install dependencies:
```bash
cd backend
pip install -r requirements.txt
cd ..
cd frontend
npm install
cd ..
```

2. Configure Firebase (see Configuration section below)

3. Run desktop app:
```bash
run.bat
```

Or run in browser:
```bash
start.bat
```

### Manual Setup
**Backend:**
```bash
cd backend
pip install -r requirements.txt
python app.py
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

## Configuration
1. Create Firebase project at https://console.firebase.google.com
2. Enable Authentication (Email/Password) and Firestore
3. Download service account key → save as `backend/firebase-key.json`
4. Copy `frontend/.env.example` to `frontend/.env` and add your Firebase config
