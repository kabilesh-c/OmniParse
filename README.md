# OmniParse - Document Intelligence Platform

A production-grade document processing platform that combines OCR, LLM extraction, and real-time visualization to transform documents into structured, actionable intelligence.

## Vision

Not just an OCR tool. A complete document intelligence platform featuring forensic-grade extraction, confidence visualization, AI corrections, comparison mode, and professional reporting - built like a Series A startup product.

## Tech Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Zustand** for state management
- **TanStack Query** for server state
- **React Hook Form** + **Zod** for form validation

### Backend
- **FastAPI** (Python 3.11) with async/await
- **PostgreSQL** (Supabase) for persistence
- **Redis** (Upstash) for caching and job queue
- **JWT** authentication
- **SQLAlchemy** ORM with Alembic migrations

### Infrastructure
- **Vercel** for frontend deployment
- **Render** for backend deployment
- **Docker** for containerization
- **GitHub** for version control

## Project Structure

```
docusense/
├── frontend/                    # Next.js application
│   ├── app/                     # App Router structure
│   ├── components/              # React components
│   ├── lib/                     # Utilities and API client
│   ├── hooks/                   # Custom React hooks
│   ├── types/                   # TypeScript interfaces
│   ├── public/                  # Static assets
│   └── package.json
│
├── backend/                     # FastAPI application
│   ├── app/                     # Application code
│   ├── tests/                   # Test suite
│   ├── requirements.txt
│   ├── Dockerfile
│   └── alembic.ini
│
├── docker-compose.yml           # Local development setup
└── .env.example                 # Environment template
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- PostgreSQL 14+
- Docker (optional)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/kabilesh-c/OmniParse.git
cd OmniParse
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Frontend Setup**:
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

4. **Backend Setup**:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
# Runs on http://localhost:8000
```

### Docker Setup

For local development with all services:
```bash
docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- PostgreSQL: localhost:5432
- Swagger Docs: http://localhost:8000/api/docs

## API Documentation

### Authentication

- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login with credentials
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Health Check

- `GET /api/health` - System status

## Security Features

- ✅ bcrypt password hashing (cost factor 12)
- ✅ JWT with refresh tokens
- ✅ CORS whitelist configuration
- ✅ Rate limiting on auth routes
- ✅ SQL injection prevention (SQLAlchemy ORM)
- ✅ Input validation with Pydantic
- ✅ Environment-based secrets management
- ✅ HTTPS enforced in production

## Development Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes with proper commits
3. Push and create pull request
4. Tests must pass before merge

## Testing

### Frontend
```bash
cd frontend
npm run test
```

### Backend
```bash
cd backend
pytest
pytest --cov=app  # With coverage
```

## Deployment

### Frontend to Vercel
```bash
vercel deploy
```

### Backend to Render
```bash
git push  # Render auto-deploys from main branch
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit with clear messages
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please create an issue on GitHub or contact the development team.

---

**Built with ❤️ for document intelligence**
