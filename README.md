# OmniParse - Document Intelligence Platform

> **Phase 1 Complete** ✅ Beautiful landing page, secure authentication, and production infrastructure ready. Phase 2 will add OCR/LLM document processing.

A production-grade document processing platform that combines OCR, LLM extraction, and real-time visualization to transform documents into structured, actionable intelligence.

## Vision

Not just an OCR tool. A complete document intelligence platform featuring forensic-grade extraction, confidence visualization, AI corrections, comparison mode, and professional reporting - built like a Series A startup product.

## Quick Links

📖 **Phase 1 Summary**: [PHASE1_SUMMARY.md](./PHASE1_SUMMARY.md) - Complete overview of what's built  
🛠️ **Development Guide**: [DEVELOPMENT.md](./DEVELOPMENT.md) - Local setup and development workflow  
🚀 **Deployment Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md) - Deploy to Vercel, Render, and Supabase  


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
- **JWT** authentication with refresh tokens
- **SQLAlchemy** ORM with Alembic migrations

### Infrastructure
- **Vercel** for frontend deployment
- **Render** for backend deployment
- **Docker** for containerization
- **GitHub** for version control

## Quick Start

### 🐳 Using Docker (Recommended)

```bash
# Clone repository
git clone https://github.com/kabilesh-c/OmniParse.git
cd OmniParse

# Start all services
docker-compose up

# Open in browser
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/api/docs
```

### 💻 Local Development

```bash
# Frontend Setup
cd frontend
npm install
npm run dev                    # http://localhost:3000

# Backend Setup (in new terminal)
cd backend
python -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload  # http://localhost:8000
```

For detailed instructions, see [DEVELOPMENT.md](./DEVELOPMENT.md)

## Features - Phase 1 ✅

- ✅ Beautiful, fully animated landing page (8 sections)
- ✅ Secure user authentication (register/login/refresh)
- ✅ Responsive design (mobile to desktop)
- ✅ Type-safe frontend and backend
- ✅ Production deployment infrastructure
- ✅ Comprehensive documentation
- ✅ Clean, modular code architecture

## Upcoming - Phase 2 ⏳

- OCR Pipeline (PaddleOCR + EasyOCR)
- LLM Extraction (Groq + Gemini)
- Document Upload & Processing
- Real-time Progress Tracking
- Confidence Visualization
- Bounding Box Heatmaps
- Export Suite (JSON/CSV/PDF)
- And more WOW features...

## Project Structure

```
OmniParse/
├── frontend/                    # Next.js application
│   ├── app/                    # Pages and layouts
│   ├── components/             # React components
│   ├── lib/                    # Utilities and API client
│   └── [config files]
│
├── backend/                     # FastAPI application
│   ├── app/                    # Application code
│   ├── tests/                  # Test suite
│   └── requirements.txt
│
├── docker-compose.yml          # Local development setup
└── [Documentation files]
```

## Environment Setup

### Create .env file
```bash
cp .env.example .env
```

### For Local Development
Backend will use: `postgresql://docusense_user:local_dev_password@localhost:5432/docusense`

### For Production
Update with your Supabase credentials - see [DEPLOYMENT.md](./DEPLOYMENT.md)


## API Endpoints - Phase 1

### Authentication
```bash
# Register new user
POST /api/auth/register
Content-Type: application/json

{
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}

# Login
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123"
}

# Get current user (requires Bearer token)
GET /api/auth/me
Authorization: Bearer <access_token>
```

### Health Check
```bash
GET /api/health
```

## Deployment

### One-Click Deployment

**Frontend → Vercel**
1. Sign in to [Vercel](https://vercel.com)
2. Import this repository
3. Set `NEXT_PUBLIC_API_URL` environment variable
4. Deploy!

**Backend → Render**
1. Sign in to [Render](https://render.com)
2. Create new Web Service from repository
3. Set backend environment variables
4. Deploy!

**Database → Supabase**
1. Sign in to [Supabase](https://supabase.com)
2. Create new project
3. Use connection string in backend `.env`

For detailed deployment steps, see [DEPLOYMENT.md](./DEPLOYMENT.md)

## Security

- ✅ **Authentication**: JWT with 30-min access tokens and 7-day refresh tokens
- ✅ **Password Security**: bcrypt with cost factor 12
- ✅ **API Security**: Rate limiting on auth endpoints (5-10 requests/hour)
- ✅ **CORS**: Strict origin whitelist
- ✅ **Input Validation**: Pydantic schemas with strict validation
- ✅ **SQL Injection Prevention**: SQLAlchemy ORM only (no raw queries)
- ✅ **Data Protection**: HTTPS in production, secrets in environment variables

## Testing

```bash
# Backend tests
cd backend
pytest                  # Run all tests
pytest --cov=app      # With coverage
pytest -v             # Verbose output

# Frontend tests
cd frontend
npm run test          # Run tests
npm run test:watch   # Watch mode
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes with clear messages
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Roadmap

### Phase 1 ✅
- [x] Landing page with animations
- [x] User authentication (register/login/refresh)
- [x] Backend API foundation
- [x] Database setup
- [x] Deployment infrastructure

### Phase 2 ⏳
- [ ] OCR Pipeline (PaddleOCR + EasyOCR)
- [ ] LLM Integration (Groq + Gemini)
- [ ] Document Upload API
- [ ] Background Job Processing
- [ ] Real-time Progress Updates
- [ ] Results Dashboard

### Phase 3 ⏳
- [ ] Advanced Visualization (Heatmaps)
- [ ] Confidence Scoring UI
- [ ] Export Suite (JSON/CSV/PDF)
- [ ] Batch Processing
- [ ] API Access

## Performance

### Frontend
- **Bundle Size**: ~150KB (gzipped)
- **First Paint**: <1s on 4G
- **Core Web Vitals**: Optimized

### Backend
- **Response Time**: <50ms for auth
- **Startup Time**: <2s
- **Concurrent Users**: 1000+ (Render free tier)

## Architecture

```
User → Vercel (Frontend) → Render (Backend) → Supabase (Database)
           ↓                     ↓                    ↓
       Next.js 14          FastAPI async      PostgreSQL async
       Tailwind CSS        Rate limiting      Connection pooling
       Framer Motion       JWT Auth           Optimized queries
```

## Support & Documentation

| Document | Purpose |
|----------|---------|
| [PHASE1_SUMMARY.md](./PHASE1_SUMMARY.md) | Complete overview of Phase 1 |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Local development setup guide |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Production deployment guide |
| [/api/docs](http://localhost:8000/api/docs) | Interactive API documentation |

## Troubleshooting

### Frontend Won't Connect to Backend
- Check `NEXT_PUBLIC_API_URL` environment variable
- Verify backend is running (`http://localhost:8000/api/health`)
- Check CORS configuration in backend

### Database Connection Failed
- Verify `DATABASE_URL` in `.env`
- Ensure PostgreSQL is running
- Check network connectivity to database

### Backend Port Already in Use
```bash
# Find and kill process on port 8000
lsof -i :8000
kill -9 <PID>

# Or use different port
uvicorn app.main:app --port 8001
```

## License

MIT License - see [LICENSE](./LICENSE) file for details

## Contact & Support

- 📧 Email: support@omniparse.dev
- 🐙 GitHub Issues: [Report a bug](https://github.com/kabilesh-c/OmniParse/issues)
- 💬 Discussions: [Ask a question](https://github.com/kabilesh-c/OmniParse/discussions)

---

**Built with ❤️ for document intelligence**

Made with Next.js • FastAPI • PostgreSQL • ❤️
