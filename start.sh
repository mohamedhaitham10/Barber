#!/bin/bash
echo ""
echo " =========================================="
echo "   BARBER HQ - Starting..."
echo " =========================================="
echo ""

if ! command -v node &> /dev/null; then
  echo " ERROR: Node.js is not installed!"
  echo " Please download it from: https://nodejs.org"
  exit 1
fi

echo " Installing dependencies..."
npm install --silent
echo ""
echo " Server is running!"
echo ""
echo " Barber App : http://localhost:3000/barber"
echo " Owner App  : http://localhost:3000/owner"
echo ""
echo " Open one of the links above in your browser."
echo " Press Ctrl+C to stop."
echo ""
node server.js
