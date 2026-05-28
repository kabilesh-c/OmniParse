@echo off
REM Setup script for Windows

echo.
echo 🚀 Setting up OmniParse - Document Intelligence Platform
echo ==================================================
echo.

REM Check prerequisites
echo 📦 Checking prerequisites...

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Python 3 is not installed. Please install Python 3.11+
    exit /b 1
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+
    exit /b 1
)

echo ✅ Prerequisites check complete
echo.

REM Install frontend dependencies
echo 📥 Installing frontend dependencies...
cd frontend
call npm install
cd ..

REM Install backend dependencies
echo.
echo 📥 Installing backend dependencies...
cd backend
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt
cd ..

REM Create .env files
echo.
echo ⚙️  Creating environment files...
if not exist "backend\.env" (
    copy backend\.env.local backend\.env
    echo ✅ Created backend\.env
) else (
    echo ⚠️  backend\.env already exists
)

if not exist "frontend\.env.local" (
    copy frontend\.env.local frontend\.env.local
    echo ✅ Created frontend\.env.local
) else (
    echo ⚠️  frontend\.env.local already exists
)

echo.
echo ✅ Setup complete!
echo.
echo 📝 Next steps:
echo 1. Frontend: npm run dev (from frontend/ directory)
echo 2. Backend: uvicorn app.main:app --reload (from backend/ directory)
echo 3. Database: Start PostgreSQL locally or use docker-compose up
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔌 Backend API: http://localhost:8000
echo 📚 API Docs: http://localhost:8000/api/docs
