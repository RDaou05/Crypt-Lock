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

## Setup on New PC

### Prerequisites
- **Python 3.7+**: Download from https://www.python.org/downloads/ (Check "Add Python to PATH" during installation)
- **Node.js 14+**: Download from https://nodejs.org/
- **Git**: Download from https://git-scm.com/

### Installation Steps

1. **Clone the repository:**
```bash
git clone <your-repo-url>
cd Crypt-Lock
```

2. **Install backend dependencies:**

**Windows:**
```bash
cd backend
python -m pip install -r requirements.txt
cd ..
```

**Mac/Linux:**
```bash
cd backend
pip3 install -r requirements.txt
cd ..
```

3. **Install frontend dependencies:**
```bash
cd frontend
npm install
cd ..
```

4. **Configure Firebase:**
   - Go to https://console.firebase.google.com
   - Create project → Enable Authentication (Email/Password) + Firestore
   - Download service account key → save as `backend/firebase-key.json`
   - Get web config → create `frontend/.env` with:
   ```env
   REACT_APP_FIREBASE_API_KEY=your_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_domain
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_bucket
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   REACT_APP_API_URL=http://localhost:5000
   ```

5. **Run the desktop app:**

**Windows:**
```bash
run.bat
```

**Mac/Linux:**
```bash
chmod +x run.sh
./run.sh
```

## Troubleshooting

**"pip not found" error:**
- Install Python from https://www.python.org/downloads/
- During installation, check "Add Python to PATH"
- Or use: `python -m pip install -r requirements.txt` instead of `pip install -r requirements.txt`
- Restart your terminal after installing Python

## Configuration
1. Create Firebase project at https://console.firebase.google.com
2. Enable Authentication (Email/Password) and Firestore
3. Download service account key → save as `backend/firebase-key.json`
4. Copy `frontend/.env.example` to `frontend/.env` and add your Firebase config
