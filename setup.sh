#!/bin/bash

# This script sets up OmniParse for local development

echo "🚀 Setting up OmniParse - Document Intelligence Platform"
echo "=================================================="

# Check prerequisites
echo "📦 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.11+"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. You can still run services locally."
fi

echo "✅ Prerequisites check complete"

# Install frontend dependencies
echo ""
echo "📥 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install backend dependencies
echo ""
echo "📥 Installing backend dependencies..."
cd backend
python3 -m venv venv
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi
pip install -r requirements.txt
cd ..

# Create .env files
echo ""
echo "⚙️  Creating environment files..."
if [ ! -f "backend/.env" ]; then
    cp backend/.env.local backend/.env
    echo "✅ Created backend/.env"
else
    echo "⚠️  backend/.env already exists"
fi

if [ ! -f "frontend/.env.local" ]; then
    cp frontend/.env.local frontend/.env.local
    echo "✅ Created frontend/.env.local"
else
    echo "⚠️  frontend/.env.local already exists"
fi

# Start services with Docker
echo ""
echo "🐳 Starting services with Docker Compose..."
docker-compose up -d

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Frontend: npm run dev (from frontend/ directory)"
echo "2. Backend: uvicorn app.main:app --reload (from backend/ directory)"
echo "3. Database: Already running via Docker Compose"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend API: http://localhost:8000"
echo "📚 API Docs: http://localhost:8000/api/docs"
echo ""
echo "💡 To stop services: docker-compose down"
