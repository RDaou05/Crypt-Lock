@echo off
echo Building Crypt Lock for Windows...
echo.

echo Step 1: Installing PyInstaller...
pip install pyinstaller

echo.
echo Step 2: Building React frontend...
cd frontend
call npm run build
cd ..

echo.
echo Step 3: Creating Windows executable...
python -m PyInstaller build.spec --clean

echo.
echo Build complete! Executable is in dist/CryptLock/CryptLock.exe
pause
