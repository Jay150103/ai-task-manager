#!/bin/bash
echo "========================================"
echo "  AI Task Manager - Setup Script"
echo "========================================"

cd backend

echo "[1/3] Creating virtual environment..."
python3 -m venv venv

echo "[2/3] Installing packages..."
source venv/bin/activate
pip install -r requirements.txt

echo "[3/3] Setup complete!"
echo ""
echo "----------------------------------------"
echo " To run the app:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   uvicorn main:app --reload"
echo ""
echo " Then open: http://localhost:8000"
echo "----------------------------------------"
