#!/bin/bash
echo "Building Crypt Lock for Mac..."
echo ""

echo "Step 1: Installing PyInstaller..."
pip3 install pyinstaller

echo "Step 2: Installing Pillow..."
pip3 install Pillow

echo ""
echo "Step 3: Building React frontend..."
cd frontend
npm run build
cd ..

echo ""
echo "Step 4: Creating Mac application..."
pyinstaller build.spec --clean

echo ""
echo "Build complete! Application is in dist/CryptLock.app"
