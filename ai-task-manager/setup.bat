@echo off
echo ========================================
echo   AI Task Manager - Setup Script
echo ========================================

cd backend

echo [1/3] Creating virtual environment...
python -m venv venv

echo [2/3] Activating venv and installing packages...
call venv\Scripts\activate
pip install -r requirements.txt

echo [3/3] Setup complete!
echo.
echo ----------------------------------------
echo  To run the app:
echo    cd backend
echo    venv\Scripts\activate
echo    uvicorn main:app --reload
echo.
echo  Then open: http://localhost:8000
echo ----------------------------------------
pause
