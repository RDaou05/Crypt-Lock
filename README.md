# Crypt Lock - Password Manager

A secure password manager built with React, Firebase, and Python.

## Features
- User authentication with Firebase Auth (Email verification required)
- Encrypted password storage
- Add, view, and delete passwords
- Client-side encryption with Python backend
- Password reset functionality
- Compile to standalone Windows/Mac executables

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
   
   **A. Get Service Account Key:**
   - Go to https://console.firebase.google.com
   - Select your project → Project Settings → Service Accounts
   - Click "Generate New Private Key"
   - Save as `backend/firebase-key.json`
   
   **B. Get Web Config:**
   - Project Settings → General → Your apps → Web app
   - Copy the config values
   - Create `frontend/.env` with:
   ```env
   REACT_APP_FIREBASE_API_KEY=your_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_domain
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_bucket
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   REACT_APP_API_URL=http://localhost:5000
   ```
   
   **C. Enable Services:**
   - Authentication → Sign-in method → Enable "Email/Password"
   - Firestore Database → Create database → Start in production mode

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

## First Time User Setup

1. **Sign Up:**
   - Enter your email and password
   - Click "Sign Up"
   - You'll be taken to a verification screen

2. **Verify Email:**
   - Check your email inbox (and spam folder)
   - Click the verification link from Firebase
   - Return to the app and click "Back to Login"

3. **Login:**
   - Enter your verified email and password
   - Click "Login"

4. **Create Master Password:**
   - On first login, you'll be prompted to create a master password
   - This encrypts all your stored passwords
   - **IMPORTANT:** Don't forget this password - it cannot be recovered!

5. **Start Adding Passwords:**
   - Click "Add Password" to store your first password
   - All passwords are encrypted with your master password

## Building Standalone Executables

### Windows Build

1. **Run Command Prompt as Administrator** (Right-click → Run as administrator)
2. Navigate to project:
   ```bash
   cd d:\Github\Crypt-Lock
   ```
3. Install PyInstaller:
   ```bash
   python -m pip install pyinstaller
   ```
4. Run build script:
   ```bash
   build-windows.bat
   ```
   Or manually:
   ```bash
   cd frontend
   npm run build
   cd ..
   python -m PyInstaller build.spec --clean
   ```
5. Your executable will be in `dist\CryptLock\CryptLock.exe`
6. Distribute the entire `dist\CryptLock` folder

### Mac Build

1. Open Terminal in project folder
2. Install PyInstaller:
   ```bash
   pip3 install pyinstaller
   ```
3. Make script executable:
   ```bash
   chmod +x build-mac.sh
   ```
4. Run build script:
   ```bash
   ./build-mac.sh
   ```
5. Your app will be in `dist/CryptLock.app`
6. Drag to Applications folder or distribute

**Note:** The compiled app includes all dependencies and your source code is obfuscated. Users don't need Python or Node.js installed.

## Troubleshooting

**"pip not found" error:**
- Install Python from https://www.python.org/downloads/
- During installation, check "Add Python to PATH"
- Or use: `python -m pip install -r requirements.txt` instead of `pip install -r requirements.txt`
- Restart your terminal after installing Python

**PyInstaller permission error:**
- Windows: Run Command Prompt as Administrator
- Or use: `python -m pip install --user pyinstaller`

**Mac build icon error ("No module named 'PIL'"):**
- Install Pillow: `pip3 install Pillow`
- This is required for converting .ico files to .icns format on macOS

**Verification emails going to spam:**
- Check your spam/junk folder
- Mark Firebase emails as "Not Spam"
- This is a limitation of Firebase's free email service

## Configuration
1. Create Firebase project at https://console.firebase.google.com
2. Enable Authentication (Email/Password) and Firestore
3. Download service account key → save as `backend/firebase-key.json`
4. Copy `frontend/.env.example` to `frontend/.env` and add your Firebase config
