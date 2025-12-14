# Build Instructions for Crypt Lock

## Building for Windows

1. Open Command Prompt in the project folder
2. Run:
   ```
   build-windows.bat
   ```
3. Your executable will be in `dist/CryptLock/CryptLock.exe`
4. Distribute the entire `dist/CryptLock` folder (not just the .exe)

## Building for Mac

1. Open Terminal in the project folder
2. Make the script executable:
   ```
   chmod +x build-mac.sh
   ```
3. Run:
   ```
   ./build-mac.sh
   ```
4. Your app will be in `dist/CryptLock.app`
5. You can drag this to Applications folder or distribute it

## Notes

- PyInstaller obfuscates your Python code into bytecode
- The React build is minified and harder to read
- Your source code is NOT easily accessible in the compiled version
- The icon from `images/crypt_lock_logo.ico` is used for the app
- Make sure `backend/firebase-key.json` exists before building
- The build includes all dependencies, so users don't need Python/Node installed

## File Size

The compiled app will be 50-150MB because it includes:
- Python runtime
- All Python packages
- React build
- Backend server

This is normal for PyInstaller apps.
