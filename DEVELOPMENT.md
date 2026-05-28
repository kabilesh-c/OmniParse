# Development Guide

## Prerequisites

- **Node.js**: v18 or higher
- **Python**: 3.11 or higher
- **PostgreSQL**: 14 or higher
- **Git**: Latest version
- **Docker** (optional but recommended): For running services locally

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/kabilesh-c/OmniParse.git
cd OmniParse

# 2. Create environment file
cp .env.example .env
# Edit .env with your configuration

# 3. Start all services
docker-compose up --build

# Frontend will be available at http://localhost:3000
# Backend will be available at http://localhost:8000
# API Docs at http://localhost:8000/api/docs
```

### Option 2: Local Development

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

Frontend will be available at `http://localhost:3000`

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start development server (with auto-reload)
uvicorn app.main:app --reload

# With custom host/port
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend API will be available at `http://localhost:8000`
API Documentation at `http://localhost:8000/api/docs`

#### Database Setup

Using Supabase (Recommended for development):
```bash
# Create a project at https://supabase.com
# Copy the async connection string to DATABASE_URL in .env
```

Or PostgreSQL locally:
```bash
# Install PostgreSQL locally or use Docker:
docker run --name omniparse-postgres -e POSTGRES_PASSWORD=local_dev_password -e POSTGRES_DB=docusense -p 5432:5432 -d postgres:16-alpine

# Update DATABASE_URL in .env:
# DATABASE_URL=postgresql+asyncpg://postgres:local_dev_password@localhost:5432/docusense
```

## Project Structure

```
OmniParse/
├── frontend/                 # Next.js 14 frontend
│   ├── app/                 # App Router pages
│   ├── components/          # React components
│   ├── lib/                 # Utilities and API client
│   ├── hooks/               # Custom React hooks
│   ├── types/               # TypeScript definitions
│   └── public/              # Static assets
│
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/            # API routes
│   │   ├── core/           # Configuration, security
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── schemas/        # Pydantic request/response models
│   │   ├── services/       # Business logic (Phase 2)
│   │   └── workers/        # Background jobs (Phase 2)
│   ├── tests/              # Test suite
│   └── requirements.txt    # Python dependencies
│
├── docker-compose.yml      # Local services orchestration
├── .env.example            # Environment template
└── README.md               # This file
```

## Key Technologies

### Frontend
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Server State**: TanStack Query
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.11
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT with Refresh tokens
- **Validation**: Pydantic
- **Task Queue**: Celery (Phase 2)
- **Testing**: pytest

## Common Development Tasks

### Format Code

Frontend:
```bash
cd frontend
npm run format
```

### Run Tests

Frontend:
```bash
cd frontend
npm run test
npm run test:watch
```

Backend:
```bash
cd backend
pytest
pytest --cov=app  # With coverage
```

### Create Database Migration

```bash
cd backend
alembic revision --autogenerate -m "Add new column"
alembic upgrade head  # Apply migrations
```

### API Testing

Using the interactive API docs:
```
http://localhost:8000/api/docs
```

Or using curl:
```bash
# Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

## Environment Variables

### Backend (.env)

```env
# Application
APP_NAME=DocuSense
ENVIRONMENT=development
SECRET_KEY=your-secret-key-min-32-chars

# Database
DATABASE_URL=postgresql+asyncpg://user:password@host:5432/docusense

# JWT
JWT_SECRET_KEY=your-jwt-secret-min-32-chars
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRE_MINUTES=30
JWT_REFRESH_EXPIRE_DAYS=7

# CORS
ALLOWED_ORIGINS=["http://localhost:3000","http://localhost:3001"]

# File Upload (Phase 2)
MAX_FILE_SIZE_MB=10
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Debugging

### Frontend
- Use React Developer Tools browser extension
- Check browser console (F12)
- Network tab for API calls
- Use `console.log()` or debugger statements

### Backend
- FastAPI auto-generated docs: `http://localhost:8000/api/docs`
- Check terminal output for detailed logs
- Use `print()` or logging module
- Access PostgreSQL: `psql -U docusense_user -d docusense`

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions to Vercel and Render.

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Commit with clear messages
4. Push and create a Pull Request

## Support

For issues and questions, please:
1. Check existing GitHub issues
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce

---

**Happy coding! 🚀**
